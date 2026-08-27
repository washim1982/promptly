// Themed "coming soon" placeholder shared by the not-yet-built sections.
export default function Placeholder({
  title,
  blurb,
  icon,
}: {
  title: string;
  blurb: string;
  icon: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
      <div className="glass w-full max-w-lg rounded-[var(--radius-panel)] p-10">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-2xl">
          {icon}
        </div>
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        <p className="mt-2 text-sm text-white/50">{blurb}</p>
        <span className="mono mt-6 inline-block rounded-full border border-white/10 px-3 py-1 text-[10px] text-[var(--color-teal)]">
          Coming soon
        </span>
      </div>
    </div>
  );
}
