// Küçük fotoğraf listesini uygulamaya alır:
//   node scripts/gorsel-boylari.mjs <boyutlar.json>
// boyutlar.json: { image_url: { w320, w640 } }. Pakete adreslerin tamamı değil,
// dosya adı ile anahtarın ilk 8 hanesi girer; adres src/lib/photoSizes.ts'te kurulur.
import { readFileSync, writeFileSync } from "node:fs";

const sizes = JSON.parse(readFileSync(process.argv[2], "utf8"));
const names = Object.entries(sizes).map(([url, size]) => {
  const [, base, name, token] =
    /^(.*\/o\/products%2F(.+))\.\w+\?alt=media&token=([0-9a-f]{8})/.exec(url) ??
    [];
  if (!base) throw new Error(`Tanınmayan adres: ${url}`);
  for (const width of ["w320", "w640"])
    if (size[width]?.split("?")[0] !== `${base}-${width}.webp`)
      throw new Error(`${width} beklenen adreste değil: ${url}`);
  return `${name}.${token}`;
});
writeFileSync(
  new URL("../src/lib/gorsel-boylari.json", import.meta.url),
  JSON.stringify(names.sort(), null, 2) + "\n"
);
console.log(`${names.length} fotoğraf`);
