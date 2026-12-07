import { Reveal } from "../motion/reveal";

/** Section title: Bricolage Grotesque with one wave-underlined phrase. `tag` and `index` are accepted but not shown. */
export function SectionHeading({
  title,
  em,
  intro,
  tone = "default",
  className = "",
}: {
  title: string;
  em?: string;
  intro?: string;
  tag?: string;
  index?: string;
  tone?: "default" | "band";
  className?: string;
}) {
  const muted = tone === "band" ? "text-band-muted" : "text-muted-foreground";
  return (
    <Reveal className={`${tone === "band" ? "on-dark" : ""} ${className}`}>
      <h2 className="display max-w-3xl text-[clamp(2.4rem,5.6vw,4.9rem)] text-balance">
        {title}
        {em && <> <em>{em}</em></>}
      </h2>
      {intro && <p className={`mt-6 max-w-xl text-lg leading-relaxed ${muted}`}>{intro}</p>}
    </Reveal>
  );
}
