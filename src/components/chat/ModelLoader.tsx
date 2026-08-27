import { useEffect, useRef, useState } from 'react';
import { useLlm } from '../../state/LlmContext';
import { MODELS } from '../../lib/models';

function gb(n: number) {
  return `${n.toFixed(1)} GB`;
}

// Shown when the GPU is available but no model is loaded yet (status: idle |
// downloading | initializing | error). Offers the dual-source choice.
export default function ModelLoader() {
  const {
    status,
    error,
    progress,
    activeModelId,
    loadModel,
    hasCachedModel,
    cacheWarning,
    dismissCacheWarning,
  } = useLlm();
  const spec = MODELS[activeModelId];
  const [cached, setCached] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hasCachedModel(activeModelId).then(setCached);
  }, [activeModelId, hasCachedModel, status]);

  const busy = status === 'downloading' || status === 'initializing';

  return (
    <div className="glass mx-auto w-full max-w-xl rounded-[var(--radius-panel)] p-8 text-center">
      <div className="neon-glow mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-neon)]/20 text-2xl text-[var(--color-neon)]">
        ✦
      </div>
      <h2 className="text-xl font-semibold text-white">Load a model</h2>
      <p className="mt-1 text-sm text-white/50">
        {spec.label} · {gb(spec.approxSizeGB)} · runs fully in your browser
      </p>

      {busy ? (
        <div className="mt-6">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[var(--color-neon)] transition-[width]"
              style={{
                width:
                  status === 'initializing'
                    ? '100%'
                    : `${Math.round((progress?.ratio ?? 0) * 100)}%`,
              }}
            />
          </div>
          <p className="mono mt-3 text-[11px] text-white/50">
            {status === 'initializing'
              ? 'Initializing WebGPU engine…'
              : progress?.totalBytes
                ? `Downloading ${Math.round((progress.ratio ?? 0) * 100)}% · ${gb(
                    progress.receivedBytes / 1e9,
                  )} / ${gb(progress.totalBytes / 1e9)}`
                : `Downloading ${gb((progress?.receivedBytes ?? 0) / 1e9)}…`}
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3">
          {cached && (
            <button
              onClick={() => loadModel({ type: 'cache' })}
              className="neon-glow rounded-xl bg-[var(--color-neon)] px-4 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Load from cache (instant)
            </button>
          )}
          {/* Local file is the reliable path for gated Gemma — make it primary. */}
          <button
            onClick={() => fileRef.current?.click()}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
              cached
                ? 'glass text-white hover:bg-white/10'
                : 'neon-glow bg-[var(--color-neon)] text-black hover:brightness-110'
            }`}
          >
            Choose a local .litertlm file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".litertlm"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadModel({ type: 'local', file });
              e.target.value = '';
            }}
          />

          {/* Direct download only works for non-gated models / authenticated
              sessions; demoted to a small secondary link. */}
          <button
            onClick={() => loadModel({ type: 'download' })}
            className="mono text-[11px] text-white/40 underline transition hover:text-white/70"
          >
            or try downloading directly (won’t work for gated models)
          </button>

          <p className="mt-1 text-[11px] leading-relaxed text-white/35">
            Gemma is gated, so in-browser download returns a login page. Accept
            the license on{' '}
            <a
              href={spec.url.replace(/\/resolve\/.+$/, '')}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-teal)] underline"
            >
              Hugging Face
            </a>
            , download the ~2 GB <span className="mono">.litertlm</span> (use the
            file’s ↓ button, not the preview link), then choose it above.
          </p>
          <p className="mono mt-1 text-[10px] text-white/30">
            Switch E2B / E4B in ⚙ Settings
          </p>
        </div>
      )}

      {status === 'error' && error && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      {/* Non-fatal: the model loaded but couldn't be cached (usually quota). */}
      {cacheWarning && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-left text-xs text-amber-200">
          <span className="shrink-0">⚠</span>
          <span className="flex-1">{cacheWarning}</span>
          <button
            onClick={dismissCacheWarning}
            aria-label="Dismiss"
            className="shrink-0 text-amber-200/60 transition hover:text-amber-100"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
