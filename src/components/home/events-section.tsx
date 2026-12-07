import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "../ui/button";
import { Reveal } from "../motion/reveal";
import { Backdrop } from "../shared/backdrop";
import { Flock } from "../motion/flock";
import { SectionHeading } from "../shared/section-heading";
import { featuredEvent, moreEvents } from "../../lib/home-content";

/** Events: one cinematic featured card on navy (gold hairline frame), three schedule rows beside it. */
export function EventsSection() {
  return (
    <section id="events" className="bg-surface py-24 lg:py-36">
      <Backdrop kind="calendar" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <SectionHeading index="04" tag="Compete" title="What is on" em="next." intro="Dates and venues are added as the events team confirms them." />
        <div className="mt-16 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Flock as="article" className="on-dark grain relative flex flex-col overflow-hidden bg-band p-8 lg:p-12">
            <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 select-none font-display text-[16rem] leading-none text-white/[0.04]">48</span>
            <p className="w-fit rounded-full border border-white/25 px-3 py-1 text-sm font-bold text-white/85">{featuredEvent.category}</p>
            <h3 className="display mt-8 max-w-lg text-[clamp(2.2rem,4.4vw,3.8rem)]">{featuredEvent.title}</h3>
            <p className="mt-6 text-sm font-bold text-accent">{featuredEvent.date}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-band-muted">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {featuredEvent.venue}
            </p>
            <p className="mt-6 max-w-md text-band-muted">{featuredEvent.description}</p>
            <p className="mt-5 text-sm text-band-muted">{featuredEvent.registration}</p>
            <Button asChild size="lg" variant="gold" className="cosiss-btn-motion mt-10 w-fit">
              <Link href={featuredEvent.href}>Reserve a team spot</Link>
            </Button>
          </Flock>

          <ul className="flex flex-col border-t border-foreground">
            {moreEvents.map((e, i) => (
              <Flock as="li" key={`${e.title}-${i}`} index={i + 1} className="flex-1 border-b">
                <Link href={e.href} className="group flex h-full items-center justify-between gap-4 px-1 py-8 transition-all duration-500 hover:bg-card hover:px-5">
                  <div>
                    <p className="text-sm font-bold text-primary dark:text-accent">{e.category}</p>
                    <h3 className="display mt-2 text-[1.9rem] leading-[1.05]">{e.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{e.date} · {e.venue}</p>
                  </div>
                  <ArrowRight className="size-6 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-accent" aria-hidden="true" />
                </Link>
              </Flock>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
