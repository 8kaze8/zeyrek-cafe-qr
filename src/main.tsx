import { StrictMode, startTransition } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { loadStep, stylesFailed, stylesLoaded } from "./lib/soba";

// Tarayıcı bu paketi stil dosyası gelince ya da düşünce çalıştırır.
if (stylesLoaded()) {
  loadStep();

  // Önbellekten gelen 164 ürün parça parça çizilir, telefon bu sırada donmaz.
  const root = createRoot(document.getElementById("root")!);
  startTransition(() =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    )
  );
} else {
  stylesFailed();
}
