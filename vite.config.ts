import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { KALANDAR_ACIK, KALANDAR_PARAM } from "./src/lib/kalandar";

/** Gece renklerini ilk boyamadan önce açar; yoksa sayfa bir an beyaz parlar. */
function kalandarFirstPaint(): Plugin {
  return {
    name: "kalandar-first-paint",
    transformIndexHtml: () => [
      {
        tag: "script",
        injectTo: "head-prepend",
        children: `(function(){var p=new URLSearchParams(location.search).get("${KALANDAR_PARAM}");if(/^\\/(menu\\/?)?$/.test(location.pathname)&&(p==="1"||(p!=="0"&&${KALANDAR_ACIK})))document.documentElement.setAttribute("data-kalandar","")})()`,
      },
    ],
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), kalandarFirstPaint()],
  optimizeDeps: {
    exclude: ["lucide-react", "@jsquash/webp"],
  },
  build: {
    // Ana chunk büyüklüğü çoğunlukla Firebase SDK'sinden gelir (menü gerçekten
    // ihtiyaç duyar). Bu bilinen taban için uyarı eşiğini yükseltiyoruz.
    chunkSizeWarningLimit: 800,
  },
});
