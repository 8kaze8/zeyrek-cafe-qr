import type { Language } from "../types/menu";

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
 * Yanlış şıklarda "kara" geçmez; Çaykara bu yüzden yanlış şık olamaz.
 */
export const QUESTIONS: { ask: Text; right: string[]; wrong: string[] }[] = [
  {
    ask: {
      tr: "Nereden geliyorsun?",
      en: "Where are you coming from?",
      ar: "من أين أتيت؟",
    },
    right: ["Karasu", "Karadere", "Çaykara"],
    wrong: ["Maçka", "Sürmene", "Akçaabat", "Tonya", "Uzungöl"],
  },
  {
    ask: {
      tr: "Nereye gidiyorsun?",
      en: "Where are you going?",
      ar: "إلى أين تذهب؟",
    },
    right: ["Karakışla", "Karadağ", "Karataş", "Karaköy"],
    wrong: ["Akdağ", "Beşikdüzü", "Yomra", "Rize", "Taşköprü"],
  },
  {
    ask: { tr: "Adın ne?", en: "What is your name?", ar: "ما اسمك؟" },
    right: ["Kara Mahmut"],
    wrong: ["Ak Mahmut", "Sarı Mahmut", "Koca Mahmut", "Deli Mahmut"],
  },
];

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
  hint: {
    tr: "İpucu: Adımın ilk iki hecesi cevabında geçsin.",
    en: "Hint: my name begins with “kara”, Turkish for black. Your answer must contain that word.",
    ar: "تلميح: يبدأ اسمي بكلمة «kara»، ومعناها «أسود» بالتركية. يجب أن ترد هذه الكلمة في جوابك.",
  },
  wrong: {
    tr: "Hımm, bu cevap postumu kaşındırdı. Bir hakkın daha var: içinde “kara” geçen cevabı seç.",
    en: "Hmm, that answer makes my fleece itch. One more try: pick the answer with “kara” in it.",
    ar: "همم، هذا الجواب جعل فروتي تحكّني. لديك محاولة أخرى: اختر الجواب الذي فيه «kara».",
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

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Bir öncekinden farklı bir soru; şıklar her seferinde karışık. */
export function drawQuestion(previous?: Text) {
  const { ask, right, wrong } = pick(
    QUESTIONS.filter((q) => q.ask !== previous)
  );
  const answer = pick(right);
  return {
    ask,
    answer,
    options: shuffle([answer, ...shuffle(wrong).slice(0, 2)]),
  };
}

/** Karışan harfler (0/O, 1/I) yok. */
export const drawCode = () =>
  Array.from({ length: 4 }, () => pick([..."ACEFHKMNPRTUVY34679"])).join("");
