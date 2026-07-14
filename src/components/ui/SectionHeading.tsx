import { Reveal } from "./Reveal";

/** Consistent editorial section header: index tag + oversized title + note. */
export function SectionHeading({
  index,
  title,
  note,
}: {
  index: string;
  title: string;
  note?: string;
}) {
  return (
    <div className="mb-12 flex flex-col gap-4 border-b border-line pb-6 md:mb-16 md:flex-row md:items-end md:justify-between">
      <div>
        <Reveal>
          <span className="section-index">{index}</span>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tightest text-ink sm:text-5xl md:text-6xl">
            {title}
          </h2>
        </Reveal>
      </div>
      {note ? (
        <Reveal delay={0.1}>
          <p className="max-w-xs font-mono text-xs leading-relaxed text-muted">
            {note}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
