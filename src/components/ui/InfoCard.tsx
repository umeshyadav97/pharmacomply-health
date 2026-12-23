import type { ReactNode } from "react";

type InfoCardProps = {
  icon?: ReactNode;
  label?: string;
  title?: string;
  children: ReactNode;
  variant?: "default" | "mint" | "surface";
  className?: string;
};

const VARIANT_CLASSES = {
  default: "bg-white border-border",
  mint: "bg-mint-surface border-primary/15",
  surface: "bg-surface border-border",
};

export function InfoCard({
  icon,
  label,
  title,
  children,
  variant = "default",
  className = "",
}: InfoCardProps) {
  return (
    <article
      className={`group flex flex-col min-w-0 rounded-3xl border p-5 sm:p-6 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-primary/30 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {icon ? (
        <div className="mb-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mint text-primary transition-transform duration-200 group-hover:scale-105">
          {icon}
        </div>
      ) : null}
      {label ? (
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted mb-1.5">
          {label}
        </p>
      ) : null}
      {title ? (
        <h3 className="text-[17px] sm:text-[18px] font-bold text-ink leading-snug wrap-anywhere mb-2">
          {title}
        </h3>
      ) : null}
      <div className="min-w-0 flex-1 text-[14px] leading-relaxed text-muted">{children}</div>
    </article>
  );
}
