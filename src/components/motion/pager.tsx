"use client";

import { useEffect, type ReactNode } from "react";
import { PAGE_IDS, pageFromHash, setPage, usePage, type PageId } from "./page-store";

/** Shows exactly one page at a time. Pages that are not on screen are not mounted, so nothing below the current
 *  page can be scrolled into: scrolling ends where the page ends. */
export function Pager({ pages }: { pages: Record<PageId, ReactNode> }) {
  const page = usePage();

  // Re-read the address bar on mount (coming back to /home from another route keeps the right page).
  useEffect(() => { setPage(pageFromHash(window.location.hash)); }, []);

  // Every page starts at its top (also covers the browser Back button).
  useEffect(() => {
    const html = document.documentElement;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = "";
    document.documentElement.dataset.page = page;
  }, [page]);

  return <>{PAGE_IDS.filter((id) => id === page).map((id) => <PageFrame key={id}>{pages[id]}</PageFrame>)}</>;
}

/** Plain pass-through: the page's own <section> stays a direct child of <main>. */
function PageFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
