import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "../motion/reveal";
import { Flock } from "../motion/flock";
import { Backdrop } from "../shared/backdrop";
import { StandInImage } from "../shared/image-placeholder";
import { SectionHeading } from "../shared/section-heading";
import { PHOTOS } from "../../lib/home-content";

/** About: asymmetric editorial spread. Oversized title across the grid, photograph on a curtain reveal,
 *  mission and vision as numbered margin notes. */
export function AboutSection() {
  return (
    <section id="about" className="bg-surface py-24 lg:py-36">
      <Backdrop kind="contours" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <SectionHeading index="01" tag="Learn" title="What COSISS is," em="and why to join." />
        <div className="mt-16 grid items-start gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 lg:-mt-8">
            <Reveal curtain>
              <StandInImage photo={PHOTOS.aboutLab} aspect="aspect-[4/5]" rounded="rounded-none" />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal index={2}>
              <p className="display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.15] tracking-[-0.02em]">
                COSISS is the computing society at MUBAS, under the ICT department. It brings students together to share knowledge, build skills that are not taught in class, showcase innovations and recognise outstanding members.
              </p>
            </Reveal>
            <dl className="mt-12 grid gap-px overflow-hidden border bg-border sm:grid-cols-2">
              {[
                ["Mission", "[Mission statement: awaiting approval from the executive.]"],
                ["Vision", "[Vision statement: awaiting approval from the executive.]"],
                ["Benefits of membership", "Member pricing on events, members-only content and resources, and a digital membership card."],
                ["History", "[History and date of establishment to be supplied.]"],
              ].map(([k, v], i) => (
                <Flock key={k} index={3 + i} className="bg-background p-6">
                  <dt className="text-lg font-extrabold tracking-tight text-foreground">{k}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-muted-foreground">{v}</dd>
                </Flock>
              ))}
            </dl>
            <Link href="/home#activities" className="group mt-10 inline-flex items-center gap-2 font-medium">
              <span className="draw-line pb-1">See what we run each week</span>
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
