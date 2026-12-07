import Link from "next/link";
import { Button } from "../ui/button";
import { Reveal } from "../motion/reveal";
import { Backdrop } from "../shared/backdrop";

const STRIP = ["Build", "Learn", "Compete", "Connect", "Ship"];

/** Closing scene: oversized call-to-action, a slow marquee of the society's verbs, and the giant wordmark bleeding off
 *  the bottom edge. The wordmark and marquee are decorative and hidden from assistive tech. */
export function JoinSection() {
  return (
    <section id="join" className="on-dark overflow-hidden bg-band text-band-foreground">
      <Backdrop kind="aurora" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-5 pt-24 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pt-36">
        <Reveal>
          <p className="label mb-6 text-accent">Join COSISS</p>
          <h2 className="display max-w-4xl text-[clamp(2.8rem,7vw,6.5rem)] text-balance">
            Bring a laptop. <strong>Leave with something running.</strong>
          </h2>
          <p className="mt-6 max-w-lg text-lg text-band-muted">
            Connect with a community that believes in learning, building and creating what comes next.
          </p>
        </Reveal>
        <Button asChild size="lg" variant="gold" className="cosiss-btn-motion w-fit">
          <Link href="/home#connect">Join COSISS</Link>
        </Button>
      </div>

      <div aria-hidden="true" className="mt-20 overflow-hidden border-y border-white/15 py-4">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {[...STRIP, ...STRIP].map((w, i) => (
                <span key={`${k}-${i}`} className="display flex items-center text-[2.4rem] text-white/80">
                  <em className="px-8">{w}</em><span className="text-accent">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <p aria-hidden="true" className="mt-10 translate-y-[0.12em] select-none whitespace-nowrap text-center font-display text-[clamp(5rem,26vw,22rem)] leading-[0.8] tracking-[-0.05em] text-white">
        COSISS
      </p>
    </section>
  );
}
