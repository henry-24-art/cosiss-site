import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "../motion/reveal";
import { Backdrop } from "../shared/backdrop";
import { Flock } from "../motion/flock";
import { SectionHeading } from "../shared/section-heading";
import { partnerTracks } from "../../lib/home-content";

/** Partnership areas as a hairline matrix: cells fill navy on hover. No invented partner logos. */
export function PartnersSection() {
  return (
    <section id="partners" className="bg-background py-24 lg:py-36">
      <Backdrop kind="mesh" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <SectionHeading index="07" tag="Partner" title="Organisations" em="that work with us." intro="Partner organisations, with their logos and links, are listed here once confirmed." />
        <ul className="mt-16 grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {partnerTracks.map((item, i) => (
            <Flock as="li" key={`${item.name}-${i}`} index={i % 3} className="bg-background">
              <Link href="/home#connect" className="group flex h-full min-h-48 flex-col justify-between p-7 transition-colors duration-500 hover:bg-band hover:text-white">
                <div className="flex items-start justify-between">
                  
                  <ArrowUpRight className="size-5 text-muted-foreground transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="display text-[1.9rem] leading-[1.05]">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-band-muted">{item.detail}</p>
                </div>
              </Link>
            </Flock>
          ))}
        </ul>
      </div>
    </section>
  );
}
