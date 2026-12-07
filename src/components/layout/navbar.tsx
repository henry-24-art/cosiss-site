"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "../ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { LogoMark } from "../shared/logo-mark";
import { usePage, pageFromHash } from "../motion/page-store";
import { NAV_LINKS } from "../../lib/nav-links";

/** Fixed opaque navbar with a 1px bottom hairline and single primary action. */
export function Navbar() {
  const page = usePage();
  const active = page === "activities" ? "about" : page;
  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <span aria-hidden="true" className="scroll-progress absolute inset-x-0 bottom-0 h-[2px] bg-accent" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-foreground"
      >
        Skip to content
      </a>
      <nav aria-label="Main" className="cosiss-nav mx-auto flex h-[76px] max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <Link href="/home" className="cosiss-brand flex shrink-0 items-center gap-2.5 font-sans text-base font-black uppercase tracking-[0.16em]">
          <LogoMark /> COSISS
        </Link>

        <ul className="cosiss-nav-links hidden items-center gap-1 rounded-full border border-foreground/10 bg-surface/75 p-1.5 xl:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pageFromHash(l.href.split("#")[1] ? "#" + l.href.split("#")[1] : "") === active ? "page" : undefined}
                className="cosiss-nav-link group relative flex items-center rounded-full px-3.5 py-2.5 font-sans text-[14px] font-bold tracking-[0.01em] text-foreground/75 transition-all duration-300 hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link href="/sign-in" className="hidden rounded-full px-3 py-2 text-sm font-bold text-foreground/80 hover:text-foreground md:inline-block">Sign in</Link>
          <Button
            asChild
            variant="gold" className="cosiss-join-btn cosiss-btn-motion h-11 rounded-full px-6 font-sans text-sm font-bold"
          >
            <Link href="/home#connect">Join COSISS</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="xl:hidden" aria-label="Open menu">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <ul className="flex flex-col px-4">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <SheetClose asChild>
                      <Link href={l.href} className="block border-b py-4 font-sans text-3xl font-extrabold tracking-tight">
                        {l.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
                <li>
                  <SheetClose asChild>
                    <Link href="/sign-in" className="block border-b py-4 font-sans text-3xl font-extrabold tracking-tight">Sign in</Link>
                  </SheetClose>
                </li>
                <li className="pt-4">
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="gold" className="w-full rounded-none"
                    >
                      <Link href="/home#connect">Join COSISS</Link>
                    </Button>
                  </SheetClose>
                </li>
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
