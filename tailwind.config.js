/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Menünün renkleri: Uzungöl (sis, ladin, göl), logo (krem) ve Trabzon
      // keşanı (kırmızı). Metin/zemin çiftleri en az 4.5:1 karşıtlık verir.
      colors: {
        mist: "#f5f7f5", // sayfa zemini
        dew: "#e3e9e5", // görsel kutusu, iskelet
        line: "#d3dcd6", // ince ayraç
        reed: "#7b8c84", // form çerçevesi
        moss: "#4c5f57", // ikincil metin
        ink: "#15241f", // ana metin
        spruce: "#1b3730",
        valley: "#3a675b", // başlıktaki gökyüzü
        lake: "#1c6474", // odak halkası
        kesan: "#a3242b",
        cream: "#f5e8da",
        // Yönetim paneli
        accent: {
          DEFAULT: "#4fa3e3",
          dark: "#357ab8",
        },
      },
      fontFamily: {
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
