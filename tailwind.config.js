/** @type {import('tailwindcss').Config} */
export default {
  // Üzerine gelme rengi yalnız farede; dokunmatikte takılı kalmaz.
  future: { hoverOnlyWhenSupported: true },
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Menünün renkleri. Gündüz ve Kalandar gecesi değerleri src/index.css'te;
      // görevleri TASARIM.md'de. Metin/zemin çiftleri en az 4.5:1.
      colors: {
        ...Object.fromEntries(
          [
            "mist",
            "surface",
            "dew",
            "line",
            "reed",
            "moss",
            "ink",
            "spruce",
            "burada",
            "fiyat",
          ].map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`])
        ),
        valley: "#3a675b", // gündüz başlığındaki gökyüzü
        kesan: "#a3242b", // Trabzon keşanı
        cream: "#f5e8da", // logonun kremi; koyu zeminde metin
        // Yönetim paneli
        accent: {
          DEFAULT: "#4fa3e3",
          dark: "#357ab8",
        },
      },
      fontFamily: {
        display: ["Rakkas", "Rakkas Yedek", "Georgia", "serif"],
        menu: [
          '"Alegreya Sans"',
          "Vazirmatn",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      animation: {
        fadeIn: "fadeIn 0.3s ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
