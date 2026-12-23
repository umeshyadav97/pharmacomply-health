import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    screens: {
      xs: "375px",
      sm: "431px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
      "3xl": "1920px",
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary)",
          dark: "var(--color-primary-dark)",
        },
        secondary: "var(--color-secondary)",
        mint: {
          DEFAULT: "var(--color-mint)",
          surface: "var(--color-mint-surface)",
        },
        surface: "var(--color-surface)",
        background: "var(--color-background)",
        ink: "var(--color-text)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
        accent: "var(--color-accent)",
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.375rem",
        "4xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(24, 53, 44, 0.04), 0 8px 24px -12px rgba(7, 91, 70, 0.08)",
        "card-hover": "0 4px 10px rgba(24, 53, 44, 0.05), 0 18px 34px -14px rgba(7, 91, 70, 0.14)",
        float: "0 14px 36px -8px rgba(7, 91, 70, 0.18), 0 2px 6px rgba(24, 53, 44, 0.05)",
        hero: "0 24px 60px -24px rgba(7, 91, 70, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
