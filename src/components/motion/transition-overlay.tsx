import { Atom, Code2, Database, Network, Server, type LucideIcon } from "lucide-react";
import { Fragment, type CSSProperties } from "react";
import type { SceneKey } from "./transition-scenes";

/** The words that sit on top of the wave while a page change is happening. */

const TITLES: Record<Exclude<SceneKey, "welcome">, { cmd: string; title: string }> = {
  home: { cmd: "cd ~", title: "Home" },
  about: { cmd: "cat about.md", title: "About us" },
  activities: { cmd: "ls ./activities", title: "What we run" },
  events: { cmd: "cal --semester", title: "This semester" },
  news: { cmd: "tail -f news.log", title: "Latest news" },
  recognition: { cmd: "git log --awards", title: "Recognition" },
  partners: { cmd: "ping partners", title: "Partners" },
  connect: { cmd: "connect --mentor", title: "COSISS Connect" },
  contact: { cmd: "mail -s hello", title: "Contact" },
  credits: { cmd: "cat credits.txt", title: "Credits" },
};

/** Computer Science and Information Systems Society: the first letters of each word carry a tech symbol. */
const WORDS: { lead: string; rest: string; icon: LucideIcon }[] = [
  { lead: "Co", rest: "mputer", icon: Code2 },
  { lead: "S", rest: "cience", icon: Atom },
  { lead: "I", rest: "nformation", icon: Database },
  { lead: "S", rest: "ystems", icon: Server },
  { lead: "S", rest: "ociety", icon: Network },
];

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export function TransitionOverlay({ scene }: { scene: SceneKey }) {
  if (scene === "welcome") {
    return (
      <div className="tw-card tw-welcome" key="welcome">
        <p className="tw-cmd tw-rise" style={i(0)}><span aria-hidden="true">$ </span>./welcome --society</p>
        <p className="tw-big" aria-label="COSISS">
          {"COSISS".split("").map((c, n) => (
            <span key={n} aria-hidden="true" className="tw-letter" style={i(n)}>{c}</span>
          ))}
        </p>
        <ul className="tw-words">
          {WORDS.map((w, n) => (
            <Fragment key={w.lead + n}>
              {n === 2 && <li className="tw-and tw-rise" style={i(n + 5)}>and</li>}
              <li className="tw-word tw-rise" style={i(n + 5)}>
                <span className="tw-sym"><w.icon aria-hidden="true" strokeWidth={2.2} /></span>
                <span className="tw-name"><b>{w.lead}</b>{w.rest}</span>
              </li>
            </Fragment>
          ))}
        </ul>
        <p className="tw-tag tw-rise" style={i(11)}>Inspiring the Next Tech Revolution</p>
      </div>
    );
  }
  const t = TITLES[scene];
  return (
    <div className="tw-card" key={scene}>
      <p className="tw-cmd tw-type"><span aria-hidden="true">$ </span>{t.cmd}</p>
      <p className="tw-title tw-rise" style={i(2)}>{t.title}</p>
    </div>
  );
}
