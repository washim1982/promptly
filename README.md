# litertlm-web-chat

A **private, browser-based AI workspace** that runs Google's **Gemma 4 (E2B / E4B)**
entirely on your device — no inference server, nothing leaves your machine. Built
on [LiteRT-LM](https://developers.google.com/edge/litert-lm/js) + **WebGPU**.

This project runs **entirely on local dev tooling — no Docker required.**

## Requirements

- **Node 20+**
- A **WebGPU** browser: Chrome / Edge **121+** (desktop, hardware acceleration on).
  Other browsers see an "unsupported" screen.

## Quick start

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (default <http://localhost:5173>).

> **Windows note:** if `npm` isn't on your PATH, use the full path, e.g.
> `"C:\Program Files\nodejs\npm.cmd" install`.

Other scripts:

```bash
npm run typecheck   # tsc -b, no emit
npm run build       # type-check + production build into dist/
npm run preview     # serve the production build locally
```

## Getting the model

The Gemma `.litertlm` files are **gated** and **multi-GB** — bring your own (they
are not bundled, and Gemma's license restricts redistribution):

1. Accept the license at
   [litert-community/gemma-4-E2B-it-litert-lm](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
   (and/or the [E4B repo](https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm)).
2. Download `gemma-4-E2B-it-web.litertlm` (~2 GB) while signed in, using the
   file's **↓ download button** (not the preview link).
3. In the app choose **"Choose a local .litertlm file"**.

The file is cached in **OPFS**, so later loads need no download and work offline.
Caching needs a few GB free — the app tells you your storage usage in ⚙ Settings,
and if space runs out it still loads the model, just without caching.

## Optional: web search

Chat, PDF Tools, and local-only Research work with **no backend at all**.

Two optional features need a Tavily-compatible search API (e.g. self-hosted
[OrioSearch](https://github.com/vkfolio/orio-search)):

- **Chat → 🌐 Web** — grounds answers in live results with citations
- **Deep Research → Web research / Deep claim verification**

The dev server proxies `/api/search` and `/api/extract` to
`http://localhost:8005` by default. Point it elsewhere with:

```bash
SEARCH_API_URL=http://my-host:8005 npm run dev
```

If nothing is listening there, these features degrade gracefully — the app
reports "web search unavailable" and answers from local knowledge only.

## Why the dev server sets special headers

WebGPU + `SharedArrayBuffer` require **cross-origin isolation**, so
`vite.config.ts` sets `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp` on both the dev and preview
servers. **Any host you deploy to must send these too**, or the model won't load.

## Features

- **Local Gemma chat** — streaming, Stop button, markdown + syntax-highlighted code
- **Web-grounded chat** (optional) — live search results with inline citations
- **Deep Research** — a multi-agent pipeline (Orchestrator → isolated Researchers
  → Analyst → adversarial Critic) with machine-verified citations and an
  integrated report
- **PDF Tools** — summarize and query PDFs on-device, including scanned PDFs via
  Tesseract.js OCR
- **Chat history** — conversations in IndexedDB with rename/delete and JSON
  export/import
- **Settings** — 8 accent themes + custom glow, chat width, temperature, max
  tokens, system prompt, per-model cache management

## Project structure

```
src/
├── lib/        models, webgpu, modelCache (OPFS), engine (@litert-lm/core),
│               pdf (pdf.js + OCR), history (IndexedDB), search, deepAgents,
│               themes, ui
├── state/      LlmContext.tsx  (status, settings, chat, history, theme)
├── components/ shell/ · chat/ · research/ · home/ · SettingsPanel
└── routes/     Home · PdfTools · Research · About · Privacy · sections
```

## Tech stack

React 18 + TypeScript + Vite 5 + Tailwind v4. Inference via `@litert-lm/core` on
WebGPU; PDF parsing via `pdfjs-dist`; OCR via `tesseract.js` (English model
self-hosted in `public/tesseract/`).

## License

Application code: MIT (or your choice). Gemma models are subject to Google's
[Gemma Terms of Use](https://ai.google.dev/gemma/terms).
