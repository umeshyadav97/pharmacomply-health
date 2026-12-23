import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "light" | "ghost" | "outline-light";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white border border-transparent hover:bg-primary-dark shadow-[0_8px_20px_-6px_rgba(7,91,70,0.42)] active:scale-[0.98]",
  secondary:
    "bg-white text-primary-dark border border-border hover:border-primary/40 hover:bg-mint-surface active:scale-[0.98]",
  light:
    "bg-white text-primary-dark border border-white/80 hover:bg-mint shadow-[0_10px_24px_-10px_rgba(0,0,0,0.22)] active:scale-[0.98]",
  "outline-light":
    "bg-white/10 text-white border border-white/30 hover:bg-white/20 backdrop-blur-sm active:scale-[0.98]",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-mint-surface hover:text-primary-dark",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-[13px] gap-1.5",
  md: "min-h-[44px] px-5 py-2.5 text-sm gap-2",
  lg: "min-h-[48px] px-6 py-3 text-[15px] gap-2.5",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-full font-semibold leading-none whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 cursor-pointer";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidthOnMobile?: boolean;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidthOnMobile = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidthOnMobile ? "w-full sm:w-auto" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidthOnMobile?: boolean;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidthOnMobile = false,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidthOnMobile ? "w-full sm:w-auto" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}
