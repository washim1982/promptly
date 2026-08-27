// Dual-source model loading with OPFS caching.
//
//   getCachedModel(spec)        -> Blob | null      (instant if previously stored)
//   downloadModel(spec, onProg) -> Blob             (stream from Hugging Face)
//   importLocalModel(spec, file)-> Blob             (user-picked .litertlm)
//   clearModel(spec) / clearAll()
//
// Both network and local-file paths persist the bytes to the Origin Private File
// System so subsequent visits load with no download and fully offline.

import type { ModelSpec } from './models';

const DIR = 'imaginarium-models';

// Every .litertlm file begins with the 8-byte ASCII magic "LITERTLM". A gated
// Hugging Face download performed while signed-out returns an HTML page instead
// of the binary; this catches that (and any other corrupt file) before we cache
// it or hand it to the engine.
const MAGIC = 'LITERTLM';

// Real .litertlm models are hundreds of MB at minimum; anything tiny is almost
// certainly an HTML error/login page or a truncated download.
const MIN_MODEL_BYTES = 50 * 1024 * 1024; // 50 MB

export async function assertValidModel(blob: Blob): Promise<void> {
  if (blob.size < MIN_MODEL_BYTES) {
    const mb = (blob.size / 1e6).toFixed(1);
    throw new Error(
      `This file is only ${mb} MB — far too small to be a model (expected ~2 GB). ` +
        'You probably saved a Hugging Face web page. Use the file’s download ' +
        'button on the repo’s "Files" tab (not the preview link), then choose it here.',
    );
  }

  const head = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const magic = String.fromCharCode(...head);
  if (magic === MAGIC) return;

  const lower = magic.toLowerCase();
  if (lower.startsWith('<!doc') || lower.startsWith('<html') || lower.startsWith('<')) {
    throw new Error(
      'That file is an HTML page, not a model. Gemma is gated — sign in to ' +
        'Hugging Face and accept the license, then download the real ' +
        '.litertlm (~2 GB) and choose it here.',
    );
  }
  throw new Error(
    `Not a valid .litertlm file (expected magic "LITERTLM", got "${magic}").`,
  );
}

async function modelsDir(): Promise<FileSystemDirectoryHandle | null> {
  if (!('storage' in navigator) || !navigator.storage?.getDirectory) return null;
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(DIR, { create: true });
}

/**
 * Ask the browser to mark this origin's storage persistent. Without it the
 * origin gets a smaller, best-effort quota that the browser may evict — the
 * usual cause of "would exceed its storage quota" when caching a ~2 GB model.
 * Best-effort: some browsers refuse silently, which is fine.
 */
async function requestPersistence(): Promise<void> {
  try {
    if (!navigator.storage?.persist || !navigator.storage.persisted) return;
    if (await navigator.storage.persisted()) return;
    await navigator.storage.persist();
  } catch {
    /* best effort only */
  }
}

/** Bytes still available to this origin, or null when unknown. */
async function freeBytes(): Promise<number | null> {
  try {
    if (!navigator.storage?.estimate) return null;
    const { usage, quota } = await navigator.storage.estimate();
    if (quota == null) return null;
    return Math.max(0, quota - (usage ?? 0));
  } catch {
    return null;
  }
}

const gb = (bytes: number) => `${(bytes / 1e9).toFixed(1)} GB`;

function quotaMessage(needed: number, free: number | null): string {
  const room = free == null ? 'not enough room' : `only ${gb(free)} free`;
  return (
    `Not cached: this model needs about ${gb(needed)} but there is ${room}. ` +
    `The model still loaded and works now, but it will have to be re-selected ` +
    `next visit. Free up disk space, or clear the other model's cache in ⚙ Settings.`
  );
}

export interface CacheWriteResult {
  cached: boolean;
  /** Human-readable reason when `cached` is false. */
  reason?: string;
}

export async function getCachedModel(spec: ModelSpec): Promise<Blob | null> {
  try {
    const dir = await modelsDir();
    if (!dir) return null;
    const handle = await dir.getFileHandle(spec.file, { create: false });
    const file = await handle.getFile();
    return file.size > 0 ? file : null;
  } catch {
    return null; // not cached yet
  }
}

/**
 * Persist the model to OPFS.
 *
 * Caching is an OPTIMIZATION, never a requirement: the caller already holds the
 * blob in memory, so a failure here (quota exceeded, OPFS disabled, disk full)
 * must NOT stop the model from loading. We report it instead and carry on.
 */
async function writeCache(spec: ModelSpec, blob: Blob): Promise<CacheWriteResult> {
  const dir = await modelsDir();
  if (!dir) {
    return { cached: false, reason: 'Storage is unavailable in this browser, so the model was not cached.' };
  }

  await requestPersistence();

  // Drop any previous copy first. createWritable() stages bytes in a temporary
  // swap file, so overwriting in place can transiently need ~2x the model size;
  // removing the old entry frees that space up front.
  try {
    await dir.removeEntry(spec.file);
  } catch {
    /* nothing cached yet */
  }

  const free = await freeBytes();
  if (free != null && free < blob.size * 1.1) {
    return { cached: false, reason: quotaMessage(blob.size, free) };
  }

  try {
    const handle = await dir.getFileHandle(spec.file, { create: true });
    const writable = await handle.createWritable();
    try {
      await writable.write(blob);
      await writable.close();
    } catch (err) {
      await writable.abort?.().catch(() => {});
      throw err;
    }
    return { cached: true };
  } catch (err) {
    // Never leave a truncated file behind — it would poison the next load.
    try {
      await dir.removeEntry(spec.file);
    } catch {
      /* already gone */
    }
    const quotaHit =
      (err as DOMException)?.name === 'QuotaExceededError' ||
      /quota/i.test((err as Error)?.message ?? '');
    return {
      cached: false,
      reason: quotaHit
        ? quotaMessage(blob.size, await freeBytes())
        : `Not cached: ${(err as Error).message}. The model still loaded and works now.`,
    };
  }
}

export interface DownloadProgress {
  receivedBytes: number;
  totalBytes: number | null; // null when server omits Content-Length
  ratio: number | null; // 0..1 or null
}

export async function downloadModel(
  spec: ModelSpec,
  onProgress?: (p: DownloadProgress) => void,
  signal?: AbortSignal,
  onCacheWarning?: (message: string) => void,
): Promise<Blob> {
  const res = await fetch(spec.url, { signal });
  if (!res.ok || !res.body) {
    throw new Error(
      `Failed to download ${spec.file} (HTTP ${res.status}). ` +
        `If this is a CORS error, use the "local file" option instead.`,
    );
  }

  const totalHeader = res.headers.get('Content-Length');
  const totalBytes = totalHeader ? Number(totalHeader) : null;

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      onProgress?.({
        receivedBytes: received,
        totalBytes,
        ratio: totalBytes ? received / totalBytes : null,
      });
    }
  }

  const blob = new Blob(chunks as BlobPart[], {
    type: 'application/octet-stream',
  });
  await assertValidModel(blob); // never cache an HTML error page
  const cacheRes = await writeCache(spec, blob);
  if (!cacheRes.cached && cacheRes.reason) onCacheWarning?.(cacheRes.reason);
  return blob;
}

export async function importLocalModel(
  spec: ModelSpec,
  file: File,
  onCacheWarning?: (message: string) => void,
): Promise<Blob> {
  await assertValidModel(file); // reject HTML / wrong files before caching
  const cacheRes = await writeCache(spec, file);
  if (!cacheRes.cached && cacheRes.reason) onCacheWarning?.(cacheRes.reason);
  return file;
}

export async function clearModel(spec: ModelSpec): Promise<void> {
  try {
    const dir = await modelsDir();
    await dir?.removeEntry(spec.file);
  } catch {
    /* nothing cached */
  }
}

export interface StorageEstimate {
  usageGB: number;
  quotaGB: number | null;
  freeGB: number | null;
  persisted: boolean;
}

export async function estimateStorage(): Promise<StorageEstimate | null> {
  if (!navigator.storage?.estimate) return null;
  try {
    const { usage, quota } = await navigator.storage.estimate();
    const persisted = (await navigator.storage.persisted?.()) ?? false;
    return {
      usageGB: (usage ?? 0) / 1e9,
      quotaGB: quota != null ? quota / 1e9 : null,
      freeGB: quota != null ? Math.max(0, quota - (usage ?? 0)) / 1e9 : null,
      persisted,
    };
  } catch {
    return null;
  }
}
