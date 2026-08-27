import { Link } from 'react-router-dom';
import RippleField from '../components/home/RippleField';
import Tutorial from '../components/home/Tutorial';

// Landing / onboarding page (route "/"). No WebGPU required, so it's also what
// crawlers and unsupported browsers see. Links into the feature pages.
export default function Home() {
  return (
    <div className="h-full overflow-y-auto">
      {/* ---- Hero with animated compute-grid background -------------------- */}
      <section className="relative flex min-h-full flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
        <RippleField />
        {/* Legibility veil over the animation (subtle — lets the field show). */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(130% 100% at 50% 45%, rgba(10,14,23,0.15) 0%, rgba(10,14,23,0.5) 60%, #0a0e17 100%)',
          }}
        />

        <div
          className="relative z-10 flex flex-col items-center"
          style={{ animation: 'lp-fade-up 0.7s ease both' }}
        >
          <div className="glass neon-glow mb-6 grid h-16 w-16 place-items-center rounded-2xl text-3xl text-[var(--color-neon)]">
            ✦
          </div>

          <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
            Imaginarium{' '}
            <span className="text-[var(--color-neon)]">AI</span>
          </h1>

          <p className="mono mt-3 text-[11px] text-[var(--color-teal)]">
            Local Gemma · WebGPU · 100% private
          </p>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            A private AI workspace that runs Google’s Gemma models entirely in
            your browser. Chat, analyze PDFs, and run multi-agent research —
            no server, nothing ever leaves your machine.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/chat"
              className="neon-glow rounded-xl bg-[var(--color-neon)] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Open Chat →
            </Link>
            <Link
              to="/research"
              className="glass rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Try Research
            </Link>
          </div>

          <div className="mono mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] text-white/35">
            <span>✓ No account</span>
            <span>✓ No data leaves the browser</span>
            <span>✓ Works offline after first load</span>
          </div>
        </div>

        <div className="mono absolute bottom-6 z-10 text-[10px] text-white/30">
          ↓ How it works
        </div>
      </section>

      {/* ---- Animated walkthrough ----------------------------------------- */}
      <section className="relative px-6 py-20">
        <Tutorial />

        <div className="mx-auto mt-14 flex max-w-5xl flex-col items-center gap-4 text-center">
          <h3 className="text-xl font-semibold text-white">
            Ready when you are
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/chat"
              className="neon-glow rounded-xl bg-[var(--color-neon)] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Launch the app
            </Link>
            <Link
              to="/pdf"
              className="glass rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              PDF Tools
            </Link>
            <Link
              to="/about"
              className="mono px-3 py-3 text-[11px] text-white/45 transition hover:text-white"
            >
              About & privacy
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
