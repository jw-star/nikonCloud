"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "nikon-recipes:wishlist";
const MAX_ITEMS = 200;
const EMPTY: readonly string[] = Object.freeze([]);

const listeners = new Set<() => void>();
let snapshot: readonly string[] | null = null;

function readStorage(): readonly string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string").slice(0, MAX_ITEMS) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): readonly string[] {
  snapshot ??= readStorage();
  return snapshot;
}

function write(next: readonly string[]): void {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (error: unknown) {
    // Private mode or quota: keep the in-memory list so the session still works.
    console.warn("Wishlist could not be persisted", error);
  }
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    snapshot = null; // Another tab changed it; re-read lazily.
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export interface Wishlist {
  ids: readonly string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}

/** "待装清单": recipes the user plans to install on their camera. */
export function useWishlist(): Wishlist {
  const ids = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  const has = useCallback((id: string) => ids.includes(id), [ids]);
  const toggle = useCallback((id: string) => {
    const current = getSnapshot();
    write(current.includes(id) ? current.filter((v) => v !== id) : [...current, id].slice(-MAX_ITEMS));
  }, []);
  const remove = useCallback((id: string) => write(getSnapshot().filter((v) => v !== id)), []);
  const clear = useCallback(() => write(EMPTY), []);

  return { ids, has, toggle, remove, clear };
}
