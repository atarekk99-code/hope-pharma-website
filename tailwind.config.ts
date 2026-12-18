import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: "#8E1D2B",
          dark: "#6B1520",
          darker: "#4E0F18",
          light: "#B23A46",
          soft: "#F3E7E8",
        },
        ink: "#1B1B1B",
        charcoal: "#232323",
        slatey: "#5A5A5A",
        mist: "#F5F3F1",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        prose: "70ch",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.05), 0 8px 24px -12px rgba(16,24,40,.18)",
      },
    },
  },
  plugins: [],
};

export default config;
