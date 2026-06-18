/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // ── Marka renk tokenları ──────────────────────────────────────────
      // Sezonluk tema değişikliği artık tek yerden yapılır. Bileşenlerde
      // sabit hex yerine bu semantik isimleri kullanın (bg-brand, text-accent…).
      colors: {
        brand: {
          DEFAULT: "#2a4c7d",
          dark: "#1a1f35",
        },
        accent: {
          DEFAULT: "#4fa3e3",
          dark: "#357ab8",
        },
        cream: "#f7e7d3",
        surface: {
          DEFAULT: "#1a1f2e",
          light: "#23283b",
          dark: "#151923",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: ['"Playfair Display"', "Georgia", "serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        float: "float 15s ease-in-out infinite",
        "float-delayed": "float-delayed 18s ease-in-out infinite",
        fadeIn: "fadeIn 0.3s ease-in-out",
        // Kartların sıralı (stagger) giriş animasyonu için.
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-10px) scale(1.05)" },
        },
        "float-delayed": {
          "0%, 100%": { transform: "translateY(0) scale(1.25)" },
          "50%": { transform: "translateY(-15px) scale(1.3)" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
