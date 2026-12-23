import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  if (align === "center") {
    return (
      <div className={`mx-auto max-w-2xl text-center mb-8 md:mb-10 ${className}`}>
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-primary mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="section-title font-bold text-ink">{title}</h2>
        {description ? (
          <p className="mt-2.5 text-[14.5px] md:text-[15.5px] leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-7 md:mb-9 ${className}`}
    >
      <div className="min-w-0 max-w-2xl">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-primary mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="section-title font-bold text-ink">{title}</h2>
        {description ? (
          <p className="mt-2 text-[14.5px] md:text-[15.5px] leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
