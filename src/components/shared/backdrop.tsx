import { NeuralNetwork } from "./neural-network";

export type BackdropKind = "network" | "contours" | "code" | "calendar" | "press" | "circuit" | "mesh" | "signal" | "aurora" | "grid";

const CODE_LINES = [
  "$ git checkout -b feature/attendance-api",
  "$ sudo systemctl restart nginx",
  "SELECT member, track FROM signups WHERE week = 8;",
  "$ ssh deploy@lab-b14 'psql -c \"\\dt\"'",
  "const app = express(); app.listen(3000);",
  "$ ufw allow 22/tcp && ufw enable",
  "git commit -m \"fix: reject empty form\"",
  "$ docker compose up --build",
  "CREATE INDEX idx_sessions_day ON sessions (day);",
  "$ npm run build && npm run test",
  "$ ping -c 4 10.0.14.1",
  "for pkt in capture: inspect(pkt.headers)",
];

/** A decorative scene that belongs to the section it sits in: network for home, survey contours for About, shell and SQL
 *  for what we run, a month grid for events, halftone newsprint for news, circuit traces for tracks, a partner mesh,
 *  radio rings for contact. It parallaxes slowly against the page (CSS scroll timeline where supported). */
export function Backdrop({ kind, className = "" }: { kind: BackdropKind; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <div className={`backdrop bd-${kind}`}>
        {kind === "network" && <NeuralNetwork maxNodes={64} className="absolute inset-0 h-full w-full opacity-60" />}
        {kind === "code" && (
          <div className="bd-code-text">
            {Array.from({ length: 3 }).flatMap((_, k) => CODE_LINES.map((l, i) => <p key={`${k}-${i}`} style={{ marginLeft: `${((i * 7 + k * 3) % 5) * 2.5}rem` }}>{l}</p>))}
          </div>
        )}
      </div>
    </div>
  );
}
