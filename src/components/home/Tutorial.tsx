import { useEffect, useRef, useState } from 'react';

// Auto-advancing "how it works" walkthrough. Each step pairs a short
// explanation with a small animated mock of the relevant UI. Hovering pauses
// the autoplay; dots + arrows allow manual navigation.

const STEP_MS = 6000;

interface Step {
  kicker: string;
  title: string;
  desc: string;
  tip: string;
  Mock: () => JSX.Element;
}

const STEPS: Step[] = [
  {
    kicker: 'Step 1 · Get the model',
    title: 'Bring a Gemma model',
    desc: 'Gemma is gated, so accept the license on Hugging Face and download the ~2 GB .litertlm file. Or try the in-app direct download for ungated models.',
    tip: 'Use the file’s ↓ button on Hugging Face — not the preview link.',
    Mock: GetModelMock,
  },
  {
    kicker: 'Step 2 · Load it',
    title: 'Load once, cached forever',
    desc: 'Choose your local .litertlm file. Imaginarium caches it in your browser’s OPFS, so every later visit loads instantly — fully offline.',
    tip: 'Switch between E2B (light) and E4B (heavier) in ⚙ Settings.',
    Mock: LoadModelMock,
  },
  {
    kicker: 'Step 3 · Chat',
    title: 'Chat on-device',
    desc: 'Ask anything — responses stream from Gemma running on your GPU. Flip on 🌐 Web to ground answers in live search results with citations.',
    tip: 'Nothing leaves your machine unless you enable web search.',
    Mock: ChatMock,
  },
  {
    kicker: 'Step 4 · Research',
    title: 'Deep Research agents',
    desc: 'An Orchestrator decomposes your question; isolated Researchers gather cited evidence; an Analyst synthesizes; an adversarial Critic verifies — ending in an integrated, referenced report. All locally on Gemma.',
    tip: 'With web research on, citations are machine-verified against real search results.',
    Mock: ResearchMock,
  },
];

export default function Tutorial() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    timer.current = window.setTimeout(
      () => setActive((a) => (a + 1) % STEPS.length),
      STEP_MS,
    );
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [active, paused]);

  const step = STEPS[active];
  const Mock = step.Mock;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-8 text-center">
        <p className="mono text-[11px] text-[var(--color-teal)]">How it works</p>
        <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          From zero to local AI in four steps
        </h2>
      </div>

      <div
        className="glass overflow-hidden rounded-[var(--radius-panel)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="grid items-stretch gap-0 md:grid-cols-2">
          {/* Animated mock — re-mounts per step so its animations restart. */}
          <div
            key={active}
            className="relative flex min-h-[280px] items-center justify-center border-b border-white/5 bg-black/20 p-6 md:border-b-0 md:border-r"
            style={{ animation: 'lp-fade-up 0.5s ease both' }}
          >
            <Mock />
          </div>

          {/* Copy */}
          <div
            key={`copy-${active}`}
            className="flex flex-col justify-center p-7"
            style={{ animation: 'lp-fade-up 0.5s ease both' }}
          >
            <p className="mono text-[11px] text-[var(--color-neon)]">
              {step.kicker}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {step.title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">
              {step.desc}
            </p>
            <p className="mono mt-4 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] leading-relaxed text-white/45">
              💡 {step.tip}
            </p>
          </div>
        </div>

        {/* Controls: progress dots + arrows */}
        <div className="flex items-center justify-between border-t border-white/5 px-5 py-3">
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setActive(i)}
                aria-label={`Go to ${s.title}`}
                className="group relative h-1.5 overflow-hidden rounded-full bg-white/15 transition-all"
                style={{ width: i === active ? 36 : 14 }}
              >
                {i === active && !paused && (
                  <span
                    className="absolute inset-y-0 left-0 bg-[var(--color-neon)]"
                    style={{ animation: `lp-bar ${STEP_MS}ms linear both` }}
                  />
                )}
                {i === active && paused && (
                  <span className="absolute inset-0 bg-[var(--color-neon)]" />
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setActive((a) => (a - 1 + STEPS.length) % STEPS.length)
              }
              aria-label="Previous step"
              className="glass grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:text-white"
            >
              ‹
            </button>
            <button
              onClick={() => setActive((a) => (a + 1) % STEPS.length)}
              aria-label="Next step"
              className="glass grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:text-white"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Mini animated mocks --------------------------------------------------

function GetModelMock() {
  return (
    <div
      className="glass w-full max-w-[280px] rounded-xl p-4"
      style={{ animation: 'lp-float 5s ease-in-out infinite' }}
    >
      <div className="flex items-center gap-2">
        <span className="text-base">🤗</span>
        <span className="mono text-[10px] text-white/50">huggingface.co</span>
      </div>
      <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
        <div className="mono truncate text-[11px] text-white">
          gemma-4-E2B-it-web.litertlm
        </div>
        <div className="mono mt-1 text-[10px] text-white/40">~2.0 GB · gated</div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[var(--color-neon)]"
            style={{ animation: 'lp-bar 2.6s ease-in-out infinite' }}
          />
        </div>
      </div>
      <div className="neon-glow mono mt-3 flex items-center justify-center gap-2 rounded-lg bg-[var(--color-neon)] px-3 py-2 text-[11px] font-bold text-black">
        ↓ Download
      </div>
    </div>
  );
}

function LoadModelMock() {
  return (
    <div className="glass w-full max-w-[280px] rounded-xl p-5 text-center">
      <div className="neon-glow mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-neon)]/20 text-xl text-[var(--color-neon)]">
        ✦
      </div>
      <div className="mt-3 text-sm font-semibold text-white">Load a model</div>
      <div className="mono mt-1 text-[10px] text-white/40">
        Gemma E2B · runs in your browser
      </div>
      <div
        className="neon-glow mono mt-4 rounded-lg bg-[var(--color-neon)] px-3 py-2 text-[11px] font-bold text-black"
        style={{ animation: 'lp-float 3s ease-in-out infinite' }}
      >
        Load from cache (instant)
      </div>
      <div className="mono mt-2 rounded-lg border border-dashed border-white/15 px-3 py-2 text-[10px] text-white/45">
        or choose a local .litertlm file
      </div>
      <div className="mono mt-3 inline-flex items-center gap-1.5 text-[9px] text-[var(--color-teal)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-teal)]" />
        cached in OPFS
      </div>
    </div>
  );
}

function ChatMock() {
  return (
    <div className="w-full max-w-[300px] space-y-3">
      <div className="flex justify-end">
        <div className="glass rounded-2xl px-3 py-2 text-[12px] text-white">
          What can you run offline?
        </div>
      </div>
      <div className="flex gap-2">
        <div className="neon-glow grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--color-neon)]/20 text-[11px] text-[var(--color-neon)]">
          ✦
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="overflow-hidden whitespace-nowrap text-[12px] leading-relaxed text-white/80"
            style={{ animation: 'lp-type 3s steps(34) infinite alternate' }}
          >
            Everything — chat, PDFs and research, fully on your GPU.
          </div>
          <span
            className="ml-0.5 inline-block h-3.5 w-1.5 bg-[var(--color-neon)] align-middle"
            style={{ animation: 'lp-blink 1s step-end infinite' }}
          />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <div className="mono neon-glow flex items-center gap-1 rounded-md border border-[var(--color-neon)]/50 bg-[var(--color-neon)]/15 px-2 py-1 text-[9px] text-white">
          🌐 Web
        </div>
        <div className="mono text-[9px] text-white/35">
          grounded answers + citations
        </div>
      </div>
    </div>
  );
}

const AGENTS = [
  { name: 'Orchestrator', dot: '#ff3da6' },
  { name: 'Researcher', dot: '#38bdf8' },
  { name: 'Analyst', dot: '#a78bfa' },
  { name: 'Critic', dot: '#fb7185' },
];

function ResearchMock() {
  return (
    <div className="w-full max-w-[300px]">
      <div className="mono mb-3 text-[10px] text-white/40">
        Iteration 1 · looping locally
      </div>
      <div className="space-y-2">
        {AGENTS.map((a, i) => (
          <div
            key={a.name}
            className="glass flex items-center gap-2 rounded-lg px-3 py-2"
            style={{
              animation: `lp-fade-up 0.5s ease both`,
              animationDelay: `${i * 0.45}s`,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: a.dot, boxShadow: `0 0 8px ${a.dot}` }}
            />
            <span className="text-[12px] text-white/80">{a.name} Agent</span>
            <span className="mono ml-auto text-[9px] text-white/30">done</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[var(--color-teal)]"
            style={{ animation: 'lp-bar 2.5s ease-in-out infinite' }}
          />
        </div>
        <span className="mono text-[9px] text-[var(--color-teal)]">
          verdict: SOUND
        </span>
      </div>
    </div>
  );
}
