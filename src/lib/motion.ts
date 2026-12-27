import { useEffect, useRef } from "react";

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Kısa kayma. Yazı baştan okunur kalsın diye saydamlık kullanılmaz. */
export function nudge(element: Element | null | undefined, from: string) {
  if (!element || reducedMotion()) return;
  element.animate?.([{ transform: from }, { transform: "none" }], {
    duration: 240,
    easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
  });
}

/** Kor çubuğu: odun baştan sona yanar, söner. Yeni geçiş eskisini keser. */
export function burn(bar: HTMLElement | null) {
  if (!bar || reducedMotion()) return;
  bar.getAnimations().forEach((a) => a.cancel());
  bar.animate?.(
    [
      { transform: "scaleX(0)", opacity: 1 },
      { transform: "scaleX(1)", opacity: 1, offset: 0.7 },
      { transform: "scaleX(1)", opacity: 0 },
    ],
    { duration: 380, easing: "ease-out" }
  );
}

/** Ekran dışında ya da sekme gizliyken hareket durur; telefon boşuna çalışmaz. */
export function usePauseOffscreen<T extends Element>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    let visible = true;
    const update = () =>
      element.toggleAttribute("data-durgun", !visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [enabled]);
  return ref;
}
