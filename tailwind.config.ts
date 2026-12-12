import type { Config } from "tailwindcss";

/* Design tokens. The palette is taken from the brand logo: gold filigree and
   wordmark, ink wordmark, ivory field, plus accents from the product range. */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem", xl: "2.5rem" },
      screens: { "2xl": "1360px" },
    },
    extend: {
      colors: {
        gold: {
          50: "#FBF7EC",
          100: "#F6EDD6",
          200: "#EBDAAC",
          300: "#DEC27B",
          400: "#D0A94F",
          500: "#C29433",
          600: "#A77B28",
          700: "#855F1F",
          800: "#63471A",
          900: "#423013",
        },
        ink: {
          50: "#F6F5F3",
          100: "#E8E5E0",
          200: "#CFC9C1",
          300: "#ADA498",
          400: "#847A6D",
          500: "#5F574C",
          600: "#4A433A",
          700: "#363029",
          800: "#23201B",
          900: "#14110E",
        },
        ivory: {
          DEFAULT: "#FCFAF6",
          50: "#FFFEFC",
          100: "#FBF8F2",
          200: "#F4EFE5",
          300: "#EAE2D3",
        },
        champagne: "#F2E7D2",
        berry: {
          50: "#FDF2F5",
          100: "#FAE0E7",
          500: "#C21E4B",
          600: "#A3183F",
          700: "#7E1230",
        },
        emerald: {
          50: "#EEF5F3",
          500: "#16584A",
          600: "#114639",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        label: ["var(--font-label)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        "display-sm": ["2rem", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "display-md": ["2.75rem", { lineHeight: "1.1", letterSpacing: "-0.015em" }],
        "display-lg": ["3.75rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-xl": ["4.75rem", { lineHeight: "1", letterSpacing: "-0.025em" }],
      },
      letterSpacing: {
        label: "0.22em",
        wider2: "0.14em",
      },
      borderRadius: {
        xs: "2px",
        sm: "3px",
        DEFAULT: "4px",
        md: "6px",
        lg: "10px",
        xl: "16px",
      },
      boxShadow: {
        subtle: "0 1px 2px rgba(20,17,14,0.04), 0 1px 3px rgba(20,17,14,0.03)",
        card: "0 2px 6px rgba(20,17,14,0.04), 0 10px 30px -12px rgba(20,17,14,0.10)",
        lift: "0 8px 18px rgba(20,17,14,0.07), 0 26px 50px -20px rgba(20,17,14,0.22)",
        gold: "0 10px 30px -12px rgba(194,148,51,0.45)",
        inset: "inset 0 0 0 1px rgba(194,148,51,0.28)",
      },
      spacing: {
        section: "clamp(4rem, 8vw, 7.5rem)",
        "section-sm": "clamp(2.75rem, 5vw, 4.5rem)",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)",
        "in-out-soft": "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
        600: "600ms",
        900: "900ms",
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #855F1F 0%, #C29433 22%, #EFD79B 48%, #C29433 74%, #855F1F 100%)",
        "gold-line":
          "linear-gradient(90deg, transparent, rgba(194,148,51,0.55) 20%, rgba(239,215,155,0.95) 50%, rgba(194,148,51,0.55) 80%, transparent)",
        "ink-veil":
          "linear-gradient(to top, rgba(20,17,14,0.72) 0%, rgba(20,17,14,0.28) 45%, rgba(20,17,14,0) 100%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 3.2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
