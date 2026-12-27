/** Uygulamadan önce açılan yükleme sobası (soba/soba.js). Yoksa sessizce geçer. */
interface Soba {
  adim(): void;
  hazir(): void;
  birak(): void;
}
const soba = () => (window as { __soba?: Soba }).__soba;

/** Gerçekleşen bir yükleme adımı: uygulama, kategoriler, ürünler. */
export const loadStep = () => soba()?.adim();
/** Menü ekranda. */
export const menuReady = () => soba()?.hazir();
/** Menü yüklenemedi; hata mesajının önünden çekilir. */
export const menuFailed = () => soba()?.birak();
