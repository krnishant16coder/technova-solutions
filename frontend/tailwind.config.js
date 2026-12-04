/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#09090F",
        surface: "#171321",
        "surface-raised": "#1E1830",
        primary: "#7C3AED",
        accent: "#A78BFA",
        line: "rgba(167, 139, 250, 0.14)",
        muted: "#A1A1B5",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Space Grotesk'", "Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 60px rgba(124, 58, 237, 0.22)",
        card: "0 18px 50px rgba(0, 0, 0, 0.28)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, rgba(167,139,250,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.07) 1px, transparent 1px)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
