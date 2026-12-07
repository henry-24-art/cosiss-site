import Link from "next/link";
import { LogoMark } from "../shared/logo-mark";
import { NAV_LINKS } from "../../lib/nav-links";

/** Footer: mono-labelled columns on navy, hairline dividers, direct mailto action and credits link. */
export function Footer() {
  return (
    <footer id="contact" className="site-footer on-dark bg-[var(--brand-ink)] text-[var(--brand-ice)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.6fr_1fr_1fr] lg:px-10">
        <div>
          <p className="flex items-center gap-3 font-sans text-lg font-extrabold tracking-[0.08em] text-white">
            <LogoMark /> COSISS
          </p>
          <p className="font-sans font-extrabold tracking-tight mt-6 max-w-md text-[1.7rem] leading-[1.15] text-white">
            Computer Science and Information Systems Society, <strong>MUBAS.</strong>
          </p>
        </div>
        <nav aria-label="Footer">
          <h3 className="text-base font-extrabold text-white">Explore</h3>
          <ul className="mt-5 space-y-3 text-base">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="draw-line pb-0.5 hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="text-base font-extrabold text-white">Get in touch</h3>
          <ul className="mt-5 space-y-3 text-base">
            <li>Chichiri, Blantyre, Malawi</li>
            <li>[Contact email to be supplied]</li>
            <li>LinkedIn: [link to be supplied]</li>
            <li>Facebook: [link to be supplied]</li>
            <li>TikTok: [link to be supplied]</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 lg:px-10">
        <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm font-semibold text-[var(--brand-ice)]">
          <span>© 2026 COSISS, MUBAS</span>
          <span className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="underline underline-offset-4 hover:text-white">Privacy policy</Link>
            <Link href="/credits" className="underline underline-offset-4 hover:text-white">Photographs via Wikimedia Commons</Link>
          </span>
        </p>
      </div>
    </footer>
  );
}
