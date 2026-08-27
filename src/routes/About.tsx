// Public, ungated content page. Real, substantive copy helps corporate web
// filters (Zscaler/BrightCloud) categorize the domain and helps SEO.
export default function About() {
  return (
    <div className="mx-auto w-full max-w-3xl overflow-y-auto px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">About Imaginarium</h1>
      <p className="mt-3 text-white/60">
        A private, browser-based AI workspace that runs Google's Gemma models
        entirely on your own device.
      </p>

      <section className="mt-8 space-y-4 text-[15px] leading-relaxed text-white/80">
        <p>
          Imaginarium is a client-side application for running large language
          models directly in your web browser using{' '}
          <a
            href="https://developers.google.com/edge/litert-lm/js"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--color-teal)] underline"
          >
            Google's LiteRT-LM
          </a>{' '}
          runtime and the WebGPU API. There is no application server performing
          inference: your prompts, your documents, and the model itself never
          leave your machine.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">How it works</h2>
        <p>
          When you load a model, the <span className="mono">.litertlm</span>{' '}
          file is read locally and executed on your GPU through WebGPU. Each
          response is generated on-device and streamed straight into the page.
          Because everything happens in the browser, the app works the same
          whether you are online or offline once the model is loaded.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">Features</h2>
        <ul className="list-disc space-y-1 pl-5 marker:text-white/40">
          <li>
            <strong className="text-white">Chat</strong> — conversational
            assistant powered by Gemma 4 (E2B / E4B).
          </li>
          <li>
            <strong className="text-white">PDF Tools</strong> — summarize and
            ask questions about PDF documents (text or scanned, via on-device
            OCR), processed entirely in your browser.
          </li>
          <li>
            <strong className="text-white">Notebook, Chat Bots, RAG Search</strong>{' '}
            — additional local-first workspaces (in progress).
          </li>
        </ul>

        <h2 className="pt-2 text-xl font-semibold text-white">Technology</h2>
        <p>
          Built with React, TypeScript, and Vite. Inference is provided by
          LiteRT-LM running on WebGPU. Models are the open-weight Gemma family
          published by the LiteRT community on Hugging Face.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">Contact</h2>
        <p>
          For questions about this site, email{' '}
          <a
            href="mailto:wasim82.khan@gmail.com"
            className="text-[var(--color-teal)] underline"
          >
            wasim82.khan@gmail.com
          </a>
          . See our{' '}
          <a href="/privacy" className="text-[var(--color-teal)] underline">
            Privacy Policy
          </a>{' '}
          for how your data is handled.
        </p>
      </section>
    </div>
  );
}
