"use client";

import { useSyncExternalStore } from "react";

/** PAGES: the home page is a set of separate pages. Only one is on screen at a time, and the visitor moves
 *  between them with the navigation tabs (each move plays a themed wave transition).
 *  The address bar keeps working: "/home#news" opens the News page, and Back/Forward move between pages. */

export const PAGE_IDS = ["home", "about", "activities", "events", "news", "recognition", "partners", "connect", "contact"] as const;
export type PageId = (typeof PAGE_IDS)[number];

/** Old section ids that now live inside another page. */
const ALIAS: Record<string, PageId> = { principle: "about", join: "contact" };

export function pageFromHash(hash: string): PageId {
  const id = hash.replace(/^#/, "");
  if ((PAGE_IDS as readonly string[]).includes(id)) return id as PageId;
  return ALIAS[id] ?? "home";
}

let current: PageId = "home";
let started = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  current = pageFromHash(window.location.hash);
  const sync = () => setPage(pageFromHash(window.location.hash));
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
}

export function getPage(): PageId {
  start();
  return current;
}

export function setPage(id: PageId) {
  if (id === current) return;
  current = id;
  emit();
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** The page on screen. The server always renders "home"; the browser switches to the address-bar page after hydration. */
export function usePage(): PageId {
  return useSyncExternalStore(subscribe, getPage, () => "home" as PageId);
}
