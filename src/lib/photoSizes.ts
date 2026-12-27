import names from "./gorsel-boylari.json";

const known = new Set(names);

/**
 * Fotoğrafın hazır küçük boyları (320 ve 640 px). Liste
 * scripts/gorsel-boylari.mjs ile üretilir. Panelden sonradan yüklenen fotoğraf
 * listede yoktur; null döner ve image_url olduğu gibi kullanılır.
 */
export function photoSizes(url: string) {
  const match =
    /^(.*\/o\/products%2F(.+))\.\w+\?alt=media&token=([0-9a-f]{8})/.exec(url);
  if (!match || !known.has(`${match[2]}.${match[3]}`)) return null;
  return {
    small: `${match[1]}-w320.webp?alt=media`,
    large: `${match[1]}-w640.webp?alt=media`,
  };
}
