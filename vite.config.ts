import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ["lucide-react", "@jsquash/webp"],
  },
  build: {
    // Ana chunk büyüklüğü çoğunlukla Firebase SDK'sinden gelir (menü gerçekten
    // ihtiyaç duyar). Bu bilinen taban için uyarı eşiğini yükseltiyoruz.
    chunkSizeWarningLimit: 800,
  },
});
