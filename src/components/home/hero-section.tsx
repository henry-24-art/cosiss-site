import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "../ui/button";
import { Backdrop } from "../shared/backdrop";
import { StandInImage } from "../shared/image-placeholder";
import { PHOTOS } from "../../lib/home-content";

const line = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Opening: one full-width column. The headline spans the whole hero; everything else hangs off it. */
export function HeroSection() {
  return (
    <section data-enter className="hero-editorial relative isolate overflow-hidden bg-background">
      <Backdrop kind="network" />
      <div className="mx-auto flex min-h-[calc(100svh-76px)] max-w-[1480px] flex-col justify-between px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pb-24 lg:pt-14">
        <p className="label flex flex-wrap items-center gap-x-4 gap-y-1 text-foreground/85">
          MUBAS · Chichiri, Blantyre
        </p>

        <div className="py-10 lg:py-6">
          <h1 className="hero-title w-full text-[clamp(3rem,9.6vw,9.5rem)]">
            <span className="mask-line"><span style={line(0)}>Computing happens</span></span>
            <span className="mask-line"><span style={line(1)}><em>after the lecture.</em></span></span>
          </h1>
          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
            <p className="anim-rise prose-lead max-w-[46rem] text-foreground/80" style={line(5)}>
              COSISS is the computing society at MUBAS. It brings students together to share knowledge, build skills that are not taught in class, showcase innovations and recognise outstanding members.
            </p>
            <div className="anim-rise flex flex-wrap gap-3" style={line(6)}>
              <Button asChild size="lg" variant="gold" className="cosiss-btn-motion h-14 rounded-none px-7 text-sm font-bold uppercase tracking-[.1em]">
                <Link href="/home#connect">Join the society <ArrowUpRight className="ml-2 size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="cosiss-btn-motion h-14 rounded-none border-foreground/25 bg-transparent px-7 text-sm font-bold uppercase tracking-[.1em] hover:border-primary hover:bg-primary hover:text-white">
                <Link href="/home#events">See this semester</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="anim-rise" style={line(7)}>
          <StandInImage photo={PHOTOS.aboutLab} aspect="aspect-[21/9]" rounded="rounded-none" />
        </div>
      </div>
    </section>
  );
}
