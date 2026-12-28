/** Uygulamadan önce açılan yükleme sobası (soba/soba.js). Yoksa sessizce geçer. */
interface Soba {
  adim(): void;
  hazir(): void;
  birak(): void;
  stilsiz(): void;
}
const soba = () => (window as { __soba?: Soba }).__soba;

/** Gerçekleşen bir yükleme adımı: uygulama, kategoriler, ürünler. */
export const loadStep = () => soba()?.adim();
/** Menü ekranda. */
export const menuReady = () => soba()?.hazir();
/** Menü yüklenemedi; hata mesajının önünden çekilir. */
export const menuFailed = () => soba()?.birak();
/** index.css uygulandı mı? İşaret o dosyanın sonundadır. */
export const stylesLoaded = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--stil-geldi")
    .trim() === "1";
/** Stil dosyası gelmedi: bir kez yenilenir, sonra hata ekranı çıkar. */
export const stylesFailed = () => soba()?.stilsiz();
