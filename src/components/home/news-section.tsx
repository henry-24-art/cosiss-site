import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "../ui/button";
import { Reveal } from "../motion/reveal";
import { Backdrop } from "../shared/backdrop";
import { Flock } from "../motion/flock";
import { StandInImage } from "../shared/image-placeholder";
import { SectionHeading } from "../shared/section-heading";
import { featuredNews, moreNews } from "../../lib/home-content";

/** News as a printed dispatch: wide photograph on a curtain reveal, serif headlines, ruled side column. */
export function NewsSection() {
  return (
    <section id="news" className="bg-background py-24 lg:py-36">
      <Backdrop kind="press" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <SectionHeading index="05" tag="Read" title="Latest" em="news." />
        <div className="mt-16 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <article className="group">
            <Reveal curtain>
              <StandInImage photo={featuredNews.photo} aspect="aspect-[16/10]" rounded="rounded-none" />
            </Reveal>
            <Reveal index={1}>
              <p className="mt-6 text-sm font-semibold text-muted-foreground">
                <span className="text-accent">{featuredNews.category}</span> · {featuredNews.date}
              </p>
              <h3 className="display mt-3 text-[clamp(2rem,4vw,3.4rem)]">{featuredNews.title}</h3>
              <p className="mt-4 max-w-xl text-muted-foreground">{featuredNews.excerpt}</p>
              <Link href={featuredNews.href} className="group/l mt-6 inline-flex items-center gap-2 font-medium">
                <span className="draw-line pb-1">Join a semester cohort</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </article>

          <ul className="border-t border-foreground">
            {moreNews.map((n, i) => (
              <Flock as="li" key={`${n.title}-${i}`} index={i} className="group flex gap-5 border-b py-6">
                <StandInImage photo={n.photo} aspect="aspect-square" rounded="rounded-none" className="w-24 shrink-0 grayscale transition-all duration-500 group-hover:grayscale-0" />
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">{n.category} · {n.date}</p>
                  <h3 className="display mt-2 text-[1.6rem] leading-[1.08]">
                    <Link href={n.href} className="draw-line pb-0.5">{n.title}</Link>
                  </h3>
                </div>
              </Flock>
            ))}
          </ul>
        </div>
        <Button asChild variant="outline" size="lg" className="cosiss-btn-motion mt-14 rounded-none">
          <Link href="/home#connect">Get the next update</Link>
        </Button>
      </div>
    </section>
  );
}
