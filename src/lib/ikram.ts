import type { Language } from "../types/menu";
import { normalizeText } from "./menu";

/*
 * Karakoncilo ikramının bütün ayarları ve metinleri. Bu dosya yalnız ikram
 * açıkken iner. Açma anahtarı: src/lib/kalandar.ts, KARAKONCILO_IKRAM.
 */

type Text = Record<Language, string>;

/** İkramın kapsamı. Ürün adları menüdeki adlarla aynıdır. */
export const RULE: Text = {
  tr: "Bir Bardak Çay, Türk Kahvesi ya da başka bir sıcak içecek. Kişi başı bir tane, yalnız kafede.",
  en: "One Tea (Glass), Turkish Coffee or another hot drink. One per person, only at the café.",
  ar: "كأس شاي أو قهوة تركية أو مشروب ساخن آخر. واحد لكل شخص، داخل المقهى فقط.",
};

/** Sayfa görünürken geçmesi gereken süre. */
export const WAIT_MS = 10_000;
/** Garsonun "Kullanıldı" düğmesini basılı tutma süresi. */
export const HOLD_MS = 1_200;

/**
 * Karakoncilo yolda rastladığına sorar; cevapta "kara" geçmezse bırakmaz.
 * Kaynak: P. N. Boratav, 100 Soruda Türk Folkloru, s. 90-91 (Karasu, Karakışla)
 * ve Rize derlemesi (Kara Mahmut, Karaköy, Karadağ).
 */
export const QUESTIONS: Text[] = [
  {
    tr: "Nereden geliyorsun?",
    en: "Where are you coming from?",
    ar: "من أين أتيت؟",
  },
  {
    tr: "Nereye gidiyorsun?",
    en: "Where are you going?",
    ar: "إلى أين تذهب؟",
  },
  { tr: "Adın ne?", en: "What is your name?", ar: "ما اسمك؟" },
];

export const MAX_ANSWER = 60;
/** Toplam deneme. Boş ve "yaklaştın" cevapları saymaz. */
export const TRIES = 2;

/** normalizeText'ten geçmiş yazımlar: "قرة" orada "قره" olur, "أسود" "اسود". */
const RIGHT = ["kara", "كارا", "قره"];
const CLOSE = ["black", "siyah", "اسود", "سوداء"];

export type Verdict = "bos" | "dogru" | "yakin" | "yanlis";

export function judge(answer: string): Verdict {
  // Görünmez yön işaretleri ve Farsça klavyenin kef harfi de sorun çıkarmasın.
  const text = normalizeText(answer.replace(/\p{Cf}/gu, "")).replace(/ک/g, "ك");
  if (!/[\p{L}\p{N}]/u.test(text)) return "bos";
  if (RIGHT.some((word) => text.includes(word))) return "dogru";
  return CLOSE.some((word) => text.includes(word)) ? "yakin" : "yanlis";
}

export const TEXT = {
  trial: { tr: "Deneme", en: "Trial", ar: "تجربة" },
  invite: {
    tr: "Bir sorum var. Bilene sıcak içecek ikram.",
    en: "I have a question. Answer it for a free hot drink.",
    ar: "لديّ سؤال. من يُجِب عنه فله مشروب ساخن مجانًا.",
  },
  waiting: {
    tr: "İkramın bekliyor. Garsona göster.",
    en: "Your free drink is waiting. Show the waiter.",
    ar: "ضيافتك بانتظارك. أرِها للنادل.",
  },
  title: {
    tr: "Karakoncilo soruyor",
    en: "Karakoncilo asks",
    ar: "كاراكونجيلو يسأل",
  },
  answer: { tr: "Cevabın", en: "Your answer", ar: "جوابك" },
  send: { tr: "Gönder", en: "Send", ar: "إرسال" },
  hint: {
    tr: "İpucu: Cevabında bir renk saklıysa yolundan çekilirim. Yüzüme bak, adıma kulak ver.",
    en: "Hint: I step aside when a colour hides in your answer. Look at my face, then listen to my name. I only know Turkish.",
    ar: "تلميح: أفسح لك الطريق إذا اختبأ لون في جوابك. انظر إلى وجهي وأصغِ إلى اسمي. لا أعرف إلا التركية.",
  },
  strongHint: {
    tr: "İpucu: Adım Karakoncilo, kömürün rengiyle başlar. O renk cevabının içinde geçsin; bir yer ya da kişi adı olabilir.",
    en: "Hint: my name, Karakoncilo, begins with the Turkish word for the colour of coal. Put that word in your answer, in the name of a place or a person.",
    ar: "تلميح: يبدأ اسمي، كاراكونجيلو (Karakoncilo)، بالكلمة التركية للون الفحم. ضع هذه الكلمة في جوابك، في اسم مكان أو شخص.",
  },
  empty: {
    tr: "Önce cevabını yaz. Hakkın duruyor.",
    en: "Write your answer first. You have not lost a try.",
    ar: "اكتب جوابك أولًا. لم تخسر محاولة.",
  },
  close: {
    tr: "Yaklaştın. O rengin adımda geçen Türkçesini söyle. Hakkın duruyor.",
    en: "Close. Now say that colour in Turkish; my name starts with it. You have not lost a try.",
    ar: "اقتربت. قل هذا اللون بالتركية، فاسمي يبدأ به. لم تخسر محاولة.",
  },
  wrong: {
    tr: "Hımm, bu cevap postumu kaşındırdı. Bir hakkın daha var.",
    en: "Hmm, that answer makes my fleece itch. You have one more try.",
    ar: "همم، هذا الجواب جعل فروتي تحكّني. لديك محاولة أخرى.",
  },
  lost: {
    tr: "Yine olmadı. Yarın yine gel.",
    en: "Not this time. Come back tomorrow.",
    ar: "لم تنجح هذه المرة. عُد غدًا.",
  },
  show: {
    tr: "Garsona göster",
    en: "Show this to the waiter",
    ar: "أرِ هذه الشاشة للنادل",
  },
  won: {
    tr: "Bildin, yolun açık.",
    en: "Right answer. You may pass.",
    ar: "جواب صحيح. طريقك مفتوح.",
  },
  code: { tr: "Kod", en: "Code", ar: "الرمز" },
  hold: {
    tr: "Kullanıldı (garson basılı tutar)",
    en: "Used (waiter: press and hold)",
    ar: "تم الاستخدام (للنادل: اضغط مطوّلًا)",
  },
  confirm: {
    tr: "Onaylamak için bir daha basın",
    en: "Press again to confirm",
    ar: "اضغط مرة أخرى للتأكيد",
  },
  used: {
    tr: "Afiyet olsun. Yarın yine gel.",
    en: "Enjoy your drink. Come back tomorrow.",
    ar: "بالهناء والشفاء. عُد غدًا.",
  },
} satisfies Record<string, Text>;

/** Kafenin saati; telefon başka saat diliminde kalmış olabilir. */
const CLOCK = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  dateStyle: "short",
  timeStyle: "medium",
});
export const cafeTime = () => CLOCK.format(new Date());
const today = () => cafeTime().split(" ")[0];

/** Günlük hak yalnız bu cihazda tutulur, hiçbir yere gönderilmez. */
export interface Turn {
  day: string;
  status: "soru" | "kazandi" | "kaybetti" | "kullanildi";
  wrong: number;
  code: string;
}

const KEY = "karakoncilo_ikram";
const key = (trial: boolean) => (trial ? `${KEY}_deneme` : KEY);
/** Depolama kapalıysa hak bu sayfa açık kaldıkça geçerlidir. */
const memory = new Map<string, Turn>();

export function readTurn(trial: boolean): Turn {
  let turn = memory.get(key(trial));
  try {
    turn = JSON.parse(localStorage.getItem(key(trial)) ?? "null") ?? turn;
  } catch {
    // depolama kapalı ya da kayıt bozuk
  }
  return turn?.day === today()
    ? turn
    : { day: today(), status: "soru", wrong: 0, code: "" };
}

export function writeTurn(trial: boolean, turn: Turn) {
  memory.set(key(trial), turn);
  try {
    localStorage.setItem(key(trial), JSON.stringify(turn));
  } catch {
    // depolama kapalı
  }
}

/** Daveti kapatana aynı oturumda bir daha çıkmaz. */
export function isDismissed(trial: boolean) {
  try {
    return sessionStorage.getItem(key(trial)) === "kapatti";
  } catch {
    return false;
  }
}
export function dismiss(trial: boolean) {
  try {
    sessionStorage.setItem(key(trial), "kapatti");
  } catch {
    // depolama kapalı → bileşenin kendi durumu yeter
  }
}

export function resetTrial() {
  memory.delete(key(true));
  try {
    localStorage.removeItem(key(true));
    sessionStorage.removeItem(key(true));
  } catch {
    // depolama kapalı
  }
}

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const drawQuestion = () => pick(QUESTIONS);

/** Karışan harfler (0/O, 1/I) yok. */
export const drawCode = () =>
  Array.from({ length: 4 }, () => pick([..."ACEFHKMNPRTUVY34679"])).join("");
