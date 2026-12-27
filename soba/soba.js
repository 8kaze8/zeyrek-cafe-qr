/* Yükleme sobası; vite.config.ts sayfanın başına gömer. İlerleme yalnız
   gerçekleşen adımları sayar: uygulama indi, kategoriler geldi, ürünler geldi,
   menü çizildi, yazı tipleri yüklendi, açılış sahnesi hazır. */
(function () {
  var W = window, D = document, H = D.documentElement;
  var EN_COK = 1880, CIKIS = 420;
  // Hiçbiri sahnede yazmaz: ilk üçü, "Sobaya odun at" ve son ad ekran okuyucu içindir.
  var S = {
    tr: ["Soba tutuşuyor, menü iniyor", "Menü hazırlanıyor", "Soba yandı, menü hazır", "Menüye geç", "Sobaya odun at", "Menünün yüklenmesi"],
    en: ["Lighting the stove, loading the menu", "Setting out the menu", "The stove is lit, the menu is ready", "Go to the menu", "Add a log to the stove", "Menu loading"],
    ar: ["الموقد يشتعل والقائمة قيد التحميل", "جارٍ تجهيز القائمة", "اشتعل الموقد والقائمة جاهزة", "انتقل إلى القائمة", "أضف حطبًا إلى الموقد", "تحميل القائمة"]
  };
  var $ = function (id) { return D.getElementById(id); };
  var al = function (k) { try { return W.sessionStorage.getItem(k); } catch (e) { return null; } };
  var dil = "";
  try { dil = W.localStorage.getItem("selectedLanguage") || ""; } catch (e) { /* depolama kapalı */ }
  if (!S[dil]) dil = (navigator.language || "").slice(0, 2).toLowerCase();
  if (!S[dil]) dil = "tr";

  var adres = W.location.search + W.location.hash;
  var zorla = /[?&]soba=1(&|#|$)/.test(adres);
  var sade = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // İçerik hazırsa bekletilmez; yalnız önizlemede soba baştan sona izlenir.
  var EN_AZ = zorla ? 1200 : 0, DOLUS = zorla ? 1050 : 300;
  // data-kalandar yalnız Kalandar açıkken ve menü adresinde bulunur.
  var goster = H.hasAttribute("data-kalandar") && (zorla || !(al("soba") || sade || /[?&]urun=/.test(adres)));
  if (goster) { H.lang = dil; H.dir = dil === "ar" ? "rtl" : "ltr"; }
  var kutu = $("soba"), bas = performance.now();
  var toplam = +kutu.getAttribute("data-adim"), olan = 0, gorunen = 0, hazir = false, bitti = !goster, saat = 0, istek = false;

  var bos = function () { var k = $("root"); return !k || !k.childElementCount; };

  // Odun okunan yönde yanar.
  var doldur = function (oran) {
    var d = $("s-dolu");
    d.setAttribute("width", String(oran * 200));
    if (dil === "ar") d.setAttribute("x", String(280 - oran * 200));
  };

  // Her odun ateşi bir seviye harlar, atılmazsa 4 saniyede bir iner. İlerlemeye dokunmaz.
  var seviye = 0, sonme = 0;
  var yak = function () {
    kutu.classList.toggle("s-tuter", seviye > 0 || gorunen > 0.12);
    kutu.querySelectorAll(".s-alev").forEach(function (f, i) { f.classList.toggle("yan", i < seviye || gorunen > 0.08 + i * 0.19); });
  };
  var sondur = function () {
    clearTimeout(sonme);
    if (seviye && !bitti && !D.hidden) sonme = setTimeout(function () { harla(seviye - 1, "1.4s"); }, 4000);
  };
  var harla = function (yeni, gecis) {
    seviye = yeni;
    kutu.style.setProperty("--gecis", gecis);
    kutu.style.setProperty("--har", String(seviye));
    yak();
    sondur();
  };

  var bitir = function () {
    if (bitti) return;
    bitti = true;
    clearInterval(saat);
    clearTimeout(sonme);
    if (hazir) doldur(1);
    var odak = kutu.contains(D.activeElement), kok = $("root");
    try { W.sessionStorage.setItem("soba", "1"); } catch (e) { /* depolama kapalı */ }
    H.setAttribute("data-soba-gecti", "");
    H.removeAttribute("data-soba");
    kutu.className = "s-bitti";
    kutu.setAttribute("aria-hidden", "true");
    if (kok) { kok.inert = false; if (odak) { kok.tabIndex = -1; kok.focus({ preventScroll: true }); } }
    var sil = function () { kutu.remove(); };
    setTimeout(sil, CIKIS + 30);
    if (sade || !kutu.animate) return sil();
    var sahne = $("s-sahne"), ev = D.querySelector("[data-soba-evi]"), o = { duration: CIKIS, easing: "ease-in-out", fill: "forwards" };
    var sol = function (e, ms) { if (e) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "forwards" }); };
    sol($("s-gec"), 120); sol(kutu.querySelector(".s-yer"), 200); sol($("s-gok"), 300);
    var e = ev && ev.getBoundingClientRect();
    if (!e || !e.width || e.bottom < 0) return sol(sahne, 250);
    // Kesitteki ev küçülür, bacası köydeki evin bacasına oturur.
    var a = sahne.getBoundingClientRect();
    var k = e.width / (a.width * 0.96), bx = a.left + a.width * 0.606, by = a.top + a.height * 0.118;
    sahne.style.transformOrigin = "60.6% 11.8%";
    sahne.animate([
      { transform: "none", opacity: 1 },
      { opacity: 1, offset: 0.55 },
      { transform: "translate(" + (e.left + e.width * 0.61 - bx) + "px," + (e.top - by) + "px) scale(" + k + ")", opacity: 0 }
    ], o);
  };

  var ciz = function () {
    var gecen = performance.now() - bas, gercek = olan / toplam;
    // Görünen çubuk gerçeğin gerisinden gelir, önüne geçmez.
    gorunen = Math.min(gercek, sade ? 1 : gorunen + 45 / DOLUS, sade ? 1 : gecen / DOLUS);
    doldur(gorunen);
    kutu.style.setProperty("--isi", gorunen.toFixed(2));
    yak();
    if (gecen >= 1500) kutu.classList.add("s-uzun");
    if ((hazir && olan >= toplam && gorunen >= 0.999 && gecen >= EN_AZ) || ((istek || gecen >= EN_COK) && !bos())) bitir();
    // Uygulama daha inmediyse arkada gösterilecek bir şey yok; soba yanmayı sürdürür.
    else if (gecen >= EN_COK) kutu.style.animation = "none";
  };
  var durum = function () {
    if (bitti) return;
    var yazi = S[dil][olan >= toplam ? 2 : olan >= toplam - 3 ? 1 : 0], cubuk = $("s-ilerleme");
    cubuk.setAttribute("aria-valuenow", String(olan));
    cubuk.setAttribute("aria-valuetext", yazi);
  };
  var adim = function () { olan = Math.min(toplam, olan + 1); durum(); };

  var sira = 0, kivSira = 0;
  var odunAt = function () {
    if (bitti) return;
    // Dokunan artık biliyor: davet burada da menüdeki sobada da susar.
    kutu.classList.remove("s-davet");
    H.setAttribute("data-soba-dokundu", "");
    harla(Math.min(seviye + 1, 5), ".3s");
    if (sade || !kutu.animate) return;
    var odun = kutu.querySelectorAll(".s-odun")[sira % 3], kiv = kutu.querySelectorAll(".s-kivilcim"), i;
    odun.animate([
      { transform: "translate(-34px,150px) rotate(-38deg)", opacity: 1 },
      { transform: "translate(-6px,-14px) rotate(8deg)", opacity: 1, offset: 0.75 },
      { transform: "translate(0,2px) scale(.8)", opacity: 0 }
    ], { duration: 300, easing: "ease-out" });
    kutu.querySelector(".s-soba").animate([{ transform: "none" }, { transform: "scale(1.02,.975)", offset: 0.3 }, { transform: "scale(.995,1.008)", offset: 0.65 }, { transform: "none" }], { duration: 340, easing: "ease-out" });
    $("s-parla").animate([{ transform: "none" }, { transform: "scale(1.04,1.5)", offset: 0.35 }, { transform: "none" }], { duration: 420, delay: 60 });
    for (i = 0; i < 3 + seviye; i++) {
      var guc = 0.7 + seviye * 0.12, x = (Math.random() - 0.5) * 150 * guc, y = (-50 - Math.random() * 90) * guc;
      kiv[kivSira++ % kiv.length].animate([
        { transform: "none", opacity: 1 },
        { transform: "translate(" + x * 0.7 + "px," + y + "px)", opacity: 1, offset: 0.6 },
        { transform: "translate(" + x + "px," + (y + 26) + "px) scale(.3)", opacity: 0 }
      ], { duration: 480 + Math.random() * 220, delay: 70, easing: "ease-out" });
    }
    sira++;
  };

  W.__soba = {
    adim: adim,
    /** Menü açılamadı: beklemenin anlamı yok, hata mesajı görünsün. */
    birak: bitir,
    /** Menü ekrana çizildi (önbellekten ya da veritabanından). */
    hazir: function () {
      if (hazir) return;
      hazir = true;
      olan = Math.max(olan, toplam - 3);
      adim();
      var bekle = function (is, ms) {
        var bir = false, tamam = function () { if (!bir) { bir = true; adim(); } };
        setTimeout(tamam, ms);
        if (is && is.then) is.then(tamam, tamam); else tamam();
      };
      bekle(D.fonts && D.fonts.ready, 300);
      var g = D.querySelector("[data-soba-sahne]");
      bekle(g && g.decode && g.decode(), 300);
    }
  };

  // Uygulama inmez ya da başlamadan çökerse boş ekran yerine yenileme düğmesi çıkar.
  var acilmadi = function () {
    var kok = $("root");
    if (!kok || !bos()) return;
    var m = { tr: ["Menü açılamadı. İnternet bağlantınızı kontrol edin.", "Yeniden dene"], en: ["The menu could not be opened. Check your connection.", "Try again"], ar: ["تعذّر فتح القائمة. تحقّق من اتصالك بالإنترنت.", "أعد المحاولة"] }[dil];
    var k = D.createElement("div"), p = D.createElement("p"), b = D.createElement("button");
    k.id = "acilmadi"; k.lang = dil; k.dir = dil === "ar" ? "rtl" : "ltr";
    p.setAttribute("role", "alert"); p.textContent = m[0];
    b.type = "button"; b.textContent = m[1];
    b.addEventListener("click", function () { W.location.reload(); });
    k.appendChild(p); k.appendChild(b); kok.appendChild(k);
    bitir();
  };
  W.addEventListener("error", function (e) {
    // Yalnız uygulama dosyası ya da onun ilk çalışması; görsel hataları sayılmaz.
    if (e.target === W || e.target.tagName === "SCRIPT") setTimeout(acilmadi, 50);
  }, true);
  D.addEventListener("visibilitychange", function () { H.toggleAttribute("data-gizli", D.hidden); sondur(); });
  D.addEventListener("DOMContentLoaded", function () { if (!bitti && $("root")) $("root").inert = true; });

  if (!goster) {
    kutu.remove();
    return;
  }
  H.setAttribute("data-soba", "");
  $("s-gec").textContent = S[dil][3];
  $("s-at").setAttribute("aria-label", S[dil][4]);
  $("s-ilerleme").setAttribute("aria-label", S[dil][5]);
  kutu.classList.add("s-davet");
  durum();
  // Uygulama daha inmediyse boş ekrana geçilmez; iner inmez açılır.
  $("s-gec").addEventListener("click", function () {
    if (!bos()) return bitir();
    istek = true;
    this.setAttribute("aria-disabled", "true");
  });
  $("s-at").addEventListener("pointerdown", odunAt);
  // Klavye ve ekran okuyucu: işaretçisiz tıklama.
  $("s-at").addEventListener("click", function (e) { if (e.detail === 0) odunAt(); });
  saat = setInterval(ciz, 45);
  ciz();
})();
