import { readFileSync } from "node:fs";
import { defineConfig, transformWithEsbuild, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { DATABASE_URL } from "./src/lib/databaseUrl";
import { KALANDAR_ACIK, KALANDAR_PARAM } from "./src/lib/kalandar";

/** uygulama, kategoriler, ürünler, çizilen menü, yazı tipleri, açılış sahnesi */
const STEPS = 6;

/**
 * WebKit (iPhone), 200 karakterden az yazısı olan sayfayı boş sayar ve paket
 * inene kadar çizmez; soba donuk kalırdı. Görünmez, okunmaz, soba ile kalkar.
 */
const WEBKIT_FILL = `<div id="s-dolgu" aria-hidden="true">${"·".repeat(320)}</div>`;

/**
 * Gece renklerini ve yükleme sobasını (soba/) uygulamadan önce açar, menü
 * verisini uygulamayla aynı anda ister (src/lib/earlyMenu.ts). Hepsi
 * index.html'e gömülür: soba, paket daha inerken ekrandadır.
 */
function kalandarFirstPaint(): Plugin {
  const read = (file: string) => readFileSync(`soba/${file}`, "utf8");
  const minify = async (file: string) =>
    (
      await transformWithEsbuild(read(file), file, {
        minify: true,
        target: "es2018",
        sourcemap: false,
      })
    ).code.trim();
  return {
    name: "kalandar-first-paint",
    transformIndexHtml: async () => [
      {
        tag: "script",
        injectTo: "head-prepend",
        children: `(function(){if(!/^\\/(menu\\/?)?$/.test(location.pathname))return;var p=new URLSearchParams(location.search).get("${KALANDAR_PARAM}");if(p==="1"||(p!=="0"&&${KALANDAR_ACIK}))document.documentElement.setAttribute("data-kalandar","");if(!window.fetch)return;var m=window.__menu={};["categories","products"].forEach(function(n){m[n]=fetch("${DATABASE_URL}/"+n+".json").then(function(r){if(!r.ok)throw r.status;return r.json()});m[n].catch(function(){})})})()`,
      },
      { tag: "style", injectTo: "head", children: await minify("soba.css") },
      {
        tag: "div",
        attrs: { id: "soba", "data-adim": String(STEPS) },
        injectTo: "body-prepend",
        children: `${WEBKIT_FILL}<div id="s-gok"></div><div id="s-sahne">${read("soba.svg")}<div id="s-ilerleme" role="progressbar" aria-valuemin="0" aria-valuenow="0" aria-valuemax="${STEPS}"></div><button id="s-at" type="button"></button></div><div id="s-yazi"><p id="s-durum"></p><p id="s-hareket"></p><button id="s-gec" type="button"></button></div>`,
      },
      {
        tag: "script",
        injectTo: "body-prepend",
        children: await minify("soba.js"),
      },
    ],
  };
}

/** Açılış sahnesi en büyük ilk çizimdir; uygulama beklenmeden iner. */
function valleyPreload(): Plugin {
  return {
    name: "valley-preload",
    transformIndexHtml: {
      order: "pre",
      handler: () =>
        KALANDAR_ACIK
          ? [
              {
                tag: "link",
                injectTo: "head",
                attrs: {
                  rel: "preload",
                  as: "image",
                  href: "/src/assets/kalandar-vadi.svg",
                },
              },
            ]
          : [],
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), valleyPreload(), kalandarFirstPaint()],
  optimizeDeps: {
    exclude: ["lucide-react", "@jsquash/webp"],
  },
  build: {
    // Firebase SDK'si yalnız panelde iner. Menü paketi bu sınırı aşarsa uyarır.
    chunkSizeWarningLimit: 400,
  },
});
