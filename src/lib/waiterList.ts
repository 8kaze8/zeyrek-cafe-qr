import { useSyncExternalStore } from "react";

/** Garsona gösterilecek liste: ürün kimliği → adet. Yalnız bu telefonda durur. */
export type WaiterList = Record<string, number>;

const KEY = "garsonListesi";
export const MAX_COUNT = 20;

function read(): WaiterList {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([, count]) =>
          Number.isInteger(count) && count > 0 && count <= MAX_COUNT
      )
    );
  } catch {
    return {};
  }
}

let list = read();
const listeners = new Set<() => void>();

function save(next: WaiterList) {
  list = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* depolama kapalı: liste sayfa açık kaldıkça durur */
  }
  listeners.forEach((listener) => listener());
}

export function setCount(id: string, count: number) {
  const next = { ...list };
  if (count > 0) next[id] = Math.min(count, MAX_COUNT);
  else delete next[id];
  save(next);
}

export const clearWaiterList = () => save({});

export function useWaiterList(): WaiterList {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => list
  );
}
