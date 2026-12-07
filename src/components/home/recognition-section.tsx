import { Backdrop } from "../shared/backdrop";
import { Flock } from "../motion/flock";
import { StandInImage } from "../shared/image-placeholder";
import { SectionHeading } from "../shared/section-heading";
import { recognisedMembers } from "../../lib/home-content";

/** Recognised members (CMS-01, CMS-05): award winners and outstanding members. Names, awards and years are placeholders until the executive supplies them. */
export function RecognitionSection() {
  return (
    <section id="recognition" className="on-dark bg-band py-24 text-band-foreground lg:py-36">
      <Backdrop kind="circuit" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <SectionHeading tone="band" index="06" tag="Recognition" title="Celebrating" em="our members." intro="Award winners and outstanding members, by year and award." />
        <ul className="mt-20 grid gap-14 sm:grid-cols-3 sm:gap-8">
          {recognisedMembers.map((m, i) => (
            <Flock as="li" key={i} index={i} className={`group ${i === 1 ? "sm:mt-20" : i === 2 ? "sm:mt-8" : ""}`}>
              <div className="relative mx-auto w-full max-w-[18rem] sm:max-w-none">
                <StandInImage
                  photo={m.photo}
                  aspect="aspect-[3/4]"
                  rounded="rounded-t-full"
                  className="ring-1 ring-accent/70 ring-offset-8 ring-offset-navy transition-transform duration-700 ease-out group-hover:-translate-y-2"
                />
              </div>
              <h3 className="display mt-8 text-[2rem] leading-[1.05]">{m.name}</h3>
              <p className="mt-2 text-lg text-band-muted">{m.award}</p>
              <p className="mt-2 text-base font-bold text-accent">{m.year}</p>
            </Flock>
          ))}
        </ul>
      </div>
    </section>
  );
}
