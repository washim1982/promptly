// Public, ungated privacy policy. Accurate (the app is genuinely local-only),
// and its presence helps domain categorization for corporate web filters + SEO.
export default function Privacy() {
  return (
    <div className="mx-auto w-full max-w-3xl overflow-y-auto px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">Privacy Policy</h1>
      <p className="mono mt-2 text-[11px] text-white/40">
        Last updated: June 21, 2026
      </p>

      <section className="mt-8 space-y-4 text-[15px] leading-relaxed text-white/80">
        <p>
          Imaginarium is designed to be private by default. It runs AI models
          entirely inside your web browser, so your data stays on your device.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">
          What we collect
        </h2>
        <p>
          <strong className="text-white">Nothing.</strong> We do not operate an
          inference server, account system, analytics, advertising, or tracking
          cookies. We do not collect, store, or transmit your prompts,
          conversations, uploaded files, or model files.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">
          Where your data goes
        </h2>
        <ul className="list-disc space-y-1 pl-5 marker:text-white/40">
          <li>
            <strong className="text-white">Prompts &amp; chats</strong> are
            processed locally on your GPU via WebGPU and are never sent to a
            server.
          </li>
          <li>
            <strong className="text-white">Documents (e.g. PDFs)</strong> are
            parsed in-browser and never uploaded.
          </li>
          <li>
            <strong className="text-white">Model files</strong> you choose are
            read locally and cached in your browser's private storage (OPFS) on
            your device only.
          </li>
          <li>
            <strong className="text-white">Settings</strong> (theme, temperature,
            chat width) are stored in your browser's local storage.
          </li>
        </ul>

        <h2 className="pt-2 text-xl font-semibold text-white">
          Third-party services
        </h2>
        <p>
          The application's runtime components (the LiteRT-LM WebAssembly module)
          may be loaded from a public content delivery network (jsDelivr).
          Optionally, you may choose to download a model from Hugging Face, which
          is governed by their respective privacy policies. No personal content
          is sent to these services.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">Data security</h2>
        <p>
          The site is served exclusively over HTTPS. Because no personal data
          leaves your browser, there is no server-side database that could be
          breached.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">Your control</h2>
        <p>
          You can clear cached models and settings at any time from the in-app
          Settings panel or by clearing your browser's site data.
        </p>

        <h2 className="pt-2 text-xl font-semibold text-white">Contact</h2>
        <p>
          Questions about this policy? Email{' '}
          <a
            href="mailto:wasim82.khan@gmail.com"
            className="text-[var(--color-teal)] underline"
          >
            wasim82.khan@gmail.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
