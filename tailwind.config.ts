import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Vazirmatn", "Tahoma", "sans-serif"],
      },
      colors: {
        navy: {
          950: "#03091f",
          900: "#061136",
          800: "#0a1c54",
          700: "#102a78",
        },
        gold: {
          300: "#fde08d",
          400: "#f7c948",
          500: "#eab308",
          600: "#ca8a04",
        },
      },
      boxShadow: {
        "glow-blue": "0 0 18px rgba(59, 130, 246, 0.45), inset 0 0 12px rgba(59, 130, 246, 0.18)",
        "glow-gold": "0 0 22px rgba(245, 158, 11, 0.55), inset 0 0 14px rgba(251, 191, 36, 0.22)",
        "glow-gold-sm": "0 0 12px rgba(245, 158, 11, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
