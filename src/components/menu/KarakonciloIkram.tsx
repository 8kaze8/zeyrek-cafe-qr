import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import type { IkramMode } from "../../lib/kalandar";
import * as I from "../../lib/ikram";
import { nudge, usePauseOffscreen } from "../../lib/motion";
import { Karakoncilo } from "./KalandarFigures";
import { Sheet } from "./Sheet";
import "./ikram.css";

interface Props {
  mode: IkramMode;
  language: Language;
  /** Başka bir pencere ya da arama açık; davet bekler. */
  busy: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

function Figure({ className }: { className?: string }) {
  return (
    <svg viewBox="262 32 92 108" className={className} aria-hidden="true">
      <Karakoncilo />
    </svg>
  );
}

/** Yalnız sekme görünürken sayar. */
function useVisibleTime(ms: number) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    let left = ms;
    let since = 0;
    let timer = 0;
    const update = () => {
      clearTimeout(timer);
      if (since) left -= performance.now() - since;
      since = document.hidden ? 0 : performance.now();
      if (since) timer = window.setTimeout(() => setDone(true), left);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [ms]);
  return done;
}

/** Arama kutusundayken klavye açıktır; davet üstüne gelmesin. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const update = () =>
      setTyping(document.activeElement instanceof HTMLInputElement);
    const later = () => setTimeout(update);
    update();
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", later);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", later);
    };
  }, []);
  return typing;
}

/** Kısa ekranda sayfa başındayken kategori çubuğu alttadır; davet onun altında
 *  kalmasın diye üstüne çıkar, çubuk yukarı gidince kenara iner. */
function useAboveNav(ref: React.RefObject<HTMLElement>, shown: boolean) {
  useLayoutEffect(() => {
    const invite = ref.current;
    const nav = document.querySelector(".cubuk");
    if (!shown || !invite || !nav) return;
    const update = () => {
      const { top, bottom } = nav.getBoundingClientRect();
      const height = window.innerHeight;
      const covers = top < height && bottom > height - invite.offsetHeight - 12;
      invite.style.setProperty(
        "--cubuk-ustu",
        covers ? `${height - top}px` : "0px"
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, shown]);
}

export default function KarakonciloIkram({
  mode,
  language,
  busy,
  open,
  onOpen,
  onClose,
}: Props) {
  const trial = mode !== "canli";
  const [turn, setTurn] = useState(() => {
    if (mode === "deneme-yeni") I.resetTrial();
    return I.readTurn(trial);
  });
  const [dismissed, setDismissed] = useState(() => I.isDismissed(trial));
  const waited = useVisibleTime(I.WAIT_MS);
  const typing = useTyping();

  const save = (next: I.Turn) => {
    I.writeTurn(trial, next);
    setTurn(next);
  };
  const leave = () => {
    I.dismiss(trial);
    setDismissed(true);
  };

  // Geri tuşu dahil, pencereyi kapatan daveti de kapatmış olur.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) leave();
    wasOpen.current = open;
  });

  // Kazanılmış ikram kapatılınca kaybolmaz; davetin yerinde bekler.
  const won = turn.status === "kazandi";
  const invited =
    !busy &&
    !open &&
    !typing &&
    (won || (waited && !dismissed && turn.status === "soru"));

  const inviteRef = useRef<HTMLDivElement>(null);
  useAboveNav(inviteRef, invited);

  // Tek Karakoncilo: kenara gelince sahnedeki ve şeritteki çekilir.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-karakoncilo", invited || open);
    return () => root.removeAttribute("data-karakoncilo");
  }, [invited, open]);

  const line = (won ? I.TEXT.waiting : I.TEXT.invite)[language];
  return (
    <>
      <p role="status" className="sr-only">
        {invited && line}
      </p>
      {invited && (
        <div
          ref={inviteRef}
          className="davet"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !won) leave();
          }}
        >
          <Figure className="davet-figur" />
          <div className="davet-balon rounded-md border border-reed bg-surface text-ink">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={onOpen}
              className="min-h-[3.5rem] min-w-0 flex-1 px-3 py-2 text-start text-base font-extrabold leading-snug [overflow-wrap:anywhere]"
            >
              {trial && (
                <span className="block text-fiyat">
                  {I.TEXT.trial[language]}
                </span>
              )}
              {line}
            </button>
            {!won && (
              <button
                type="button"
                onClick={leave}
                aria-label={translations.close_button[language]}
                className="flex h-11 w-11 shrink-0 items-center justify-center"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
      {open && (
        <Sheet
          label={I.TEXT.title[language]}
          closeLabel={translations.close_button[language]}
          onClose={onClose}
        >
          <Game language={language} trial={trial} turn={turn} onTurn={save} />
        </Sheet>
      )}
    </>
  );
}

function Game({
  language,
  trial,
  turn,
  onTurn,
}: {
  language: Language;
  trial: boolean;
  turn: I.Turn;
  onTurn: (turn: I.Turn) => void;
}) {
  const [question] = useState(I.drawQuestion);
  // Yazılan yalnız burada durur; ne saklanır ne gönderilir.
  const [said, setSaid] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const figureRef = usePauseOffscreen<HTMLDivElement>();
  const { status, wrong } = turn;

  // Form kalkınca odak kaybolmaz, yeni başlık okunur.
  const seen = useRef(status);
  useEffect(() => {
    if (seen.current === status) return;
    seen.current = status;
    headingRef.current?.focus();
  }, [status]);

  const answer = (text: string): I.Verdict => {
    const verdict = I.judge(text);
    if (verdict === "bos" || verdict === "yakin") return verdict;
    setSaid(text.trim());
    // Hak başka sekmede kullanılmış olabilir.
    const now = I.readTurn(trial);
    if (now.status !== "soru") onTurn(now);
    else if (verdict === "dogru")
      onTurn({ ...now, status: "kazandi", code: I.drawCode() });
    else {
      nudge(figureRef.current?.firstElementChild, "translateX(-14px)");
      const next = now.wrong + 1;
      onTurn({
        ...now,
        wrong: next,
        status: next < I.TRIES ? "soru" : "kaybetti",
      });
    }
    return verdict;
  };

  const heading = {
    soru: question,
    kazandi: I.TEXT.show,
    kaybetti: I.TEXT.lost,
    kullanildi: I.TEXT.used,
  }[status];

  return (
    <>
      <div
        ref={figureRef}
        className={status === "kazandi" ? "ikram-sahne gezer" : "ikram-sahne"}
      >
        <Figure className="h-28 w-24" />
      </div>
      <div className="sheet-ic [overflow-wrap:anywhere]">
        {trial && (
          <p className="mb-3 rounded-md border-2 border-fiyat px-3 py-1 text-center text-2xl font-extrabold text-fiyat">
            {I.TEXT.trial[language]}
          </p>
        )}
        <p role="status" className="text-lg leading-snug text-moss">
          {status === "soru"
            ? I.TEXT.title[language]
            : status === "kazandi" && I.TEXT.won[language]}
        </p>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-1 text-2xl font-extrabold leading-tight outline-none"
        >
          {heading[language]}
        </h2>
        {status === "soru" && (
          <AnswerForm
            language={language}
            wrong={wrong}
            said={said}
            onAnswer={answer}
          />
        )}
        {status !== "soru" && said && (
          <p className="mt-2 text-base leading-snug text-moss">
            {I.TEXT.answer[language]}: <bdi>{said}</bdi>
          </p>
        )}
        {status === "kazandi" && (
          <Prize
            language={language}
            code={turn.code}
            onUsed={() => onTurn({ ...turn, status: "kullanildi" })}
          />
        )}
        {(status === "soru" || status === "kazandi") && (
          <p className="mt-4 border-t border-line pt-3 text-base leading-snug text-moss">
            {I.RULE[language]}
          </p>
        )}
      </div>
    </>
  );
}

/** Ekran klavyesi sayfayı küçültmez, üstünü örter. Pencere kalan alana sığar,
 *  yazı alanı ile düğme klavyenin hemen üstünde kalır. */
function useAboveKeyboard(row: React.RefObject<HTMLElement>, change: unknown) {
  useEffect(() => {
    const view = window.visualViewport;
    const dialog = row.current?.closest("dialog");
    if (!view || !dialog) return;
    const update = () => {
      const covered = window.innerHeight - view.height - view.offsetTop;
      // Parmakla yakınlaştırma da alanı küçültür; o klavye değildir.
      const open = view.scale < 1.05 && window.innerHeight - view.height > 120;
      dialog.toggleAttribute("data-klavye", open);
      dialog.style.setProperty("--klavye", `${Math.max(0, covered)}px`);
      dialog.style.setProperty("--gorunen", `${view.height}px`);
      return open;
    };
    // Yalnız klavye açılınca kaydırır; elle kaydırmaya karışmaz.
    const settle = () => {
      if (update()) row.current?.scrollIntoView({ block: "end" });
    };
    settle();
    view.addEventListener("resize", settle);
    view.addEventListener("scroll", update);
    return () => {
      view.removeEventListener("resize", settle);
      view.removeEventListener("scroll", update);
      dialog.removeAttribute("data-klavye");
    };
  }, [row, change]);
}

function AnswerForm({
  language,
  wrong,
  said,
  onAnswer,
}: {
  language: Language;
  wrong: number;
  said: string;
  onAnswer: (text: string) => I.Verdict;
}) {
  const [text, setText] = useState("");
  // Sayaç, aynı uyarı üst üste gelince yeniden okunmasını sağlar.
  const [reply, setReply] = useState<{ verdict: I.Verdict; count: number }>();
  const rowRef = useRef<HTMLDivElement>(null);
  const id = useId();
  useAboveKeyboard(rowRef, reply);

  const message =
    reply &&
    {
      bos: I.TEXT.empty,
      yakin: I.TEXT.close,
      yanlis: I.TEXT.wrong,
      dogru: null,
    }[reply.verdict];

  return (
    <form
      noValidate
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        const verdict = onAnswer(text);
        if (verdict === "yanlis") setText("");
        setReply({ verdict, count: (reply?.count ?? 0) + 1 });
      }}
    >
      <p
        id={`${id}-ipucu`}
        aria-live="polite"
        className="text-base leading-snug"
      >
        {(wrong ? I.TEXT.strongHint : I.TEXT.hint)[language]}
      </p>
      <div id={`${id}-hata`} aria-live="assertive">
        {message && (
          <p
            key={reply.count}
            className="mt-3 border-s-4 border-fiyat ps-3 text-base font-extrabold leading-snug"
          >
            {reply.verdict === "yanlis" && (
              <span className="block font-medium">
                {I.TEXT.answer[language]}: <bdi>{said}</bdi>
              </span>
            )}
            {message[language]}
          </p>
        )}
      </div>
      <label htmlFor={id} className="mt-3 block text-lg font-extrabold">
        {I.TEXT.answer[language]}
      </label>
      <div ref={rowRef} className="cevap mt-1 flex flex-wrap gap-2">
        <input
          id={id}
          type="text"
          // Boşken sayfanın yönünde, yazılınca yazının yönünde durur.
          dir={text ? "auto" : undefined}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={I.MAX_ANSWER}
          enterKeyHint="send"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={!!message}
          aria-describedby={`${id}-hata ${id}-ipucu`}
          className="min-h-[3.25rem] min-w-0 flex-[1_1_9rem] rounded-md border border-reed bg-surface px-3 text-xl text-ink"
        />
        <button
          type="submit"
          className="min-h-[3.25rem] rounded-md border-2 border-ink bg-surface px-4 text-lg font-extrabold"
        >
          {I.TEXT.send[language]}
        </button>
      </div>
    </form>
  );
}

function Prize({
  language,
  code,
  onUsed,
}: {
  language: Language;
  code: string;
  onUsed: () => void;
}) {
  // Akan saat, ekran görüntüsünü canlı ekrandan ayırır.
  const [time, setTime] = useState(I.cafeTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(I.cafeTime()), 250);
    return () => clearInterval(timer);
  }, []);

  const [holding, setHolding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const usedRef = useRef(onUsed);
  useLayoutEffect(() => {
    usedRef.current = onUsed;
  });
  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(() => usedRef.current(), I.HOLD_MS);
    return () => clearTimeout(timer);
  }, [holding]);

  const [date, clock] = time.split(" ");
  const isPress = (key: string) => key === "Enter" || key === " ";
  return (
    <>
      <p role="timer" dir="ltr" className="mt-3 text-center font-extrabold">
        <span className="block text-lg leading-snug">{date}</span>
        <span className="block text-[3.25rem] leading-none tabular-nums">
          {clock}
        </span>
      </p>
      <p className="mt-3 text-center text-2xl">
        {I.TEXT.code[language]}{" "}
        <bdi className="font-extrabold tracking-[0.15em]">{code}</bdi>
      </p>
      <button
        type="button"
        className="basili-tut mt-4 min-h-[3.5rem] w-full rounded-md border-2 border-ink bg-surface px-4 py-2 text-lg font-extrabold"
        data-basili={holding || undefined}
        style={{ "--tut": `${I.HOLD_MS}ms` } as React.CSSProperties}
        onPointerDown={(e) => {
          if (e.button === 0) setHolding(true);
        }}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (!isPress(e.key)) return;
          e.preventDefault();
          setHolding(true);
        }}
        onKeyUp={(e) => {
          if (!isPress(e.key)) return;
          e.preventDefault();
          setHolding(false);
        }}
        onBlur={() => setHolding(false)}
        // Ekran okuyucu basılı tutamaz, yalnız tıklama gönderir: iki kez sorar.
        onClick={(e) => {
          if (e.detail !== 0) return;
          if (confirming) onUsed();
          else setConfirming(true);
        }}
      >
        <span className="relative">
          {(confirming ? I.TEXT.confirm : I.TEXT.hold)[language]}
        </span>
      </button>
    </>
  );
}
