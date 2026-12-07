import Image from "next/image";
import { CodeXml, Network } from "lucide-react";
import { PHOTOS } from "../../lib/home-content";

/** The site's signature visual: a 2x2 grid echoing the four quadrants of the COSISS logo.
 *  Photo tiles on the top-left and bottom-right, symbol tiles on the other diagonal.
 *  Photos are the stand-ins from lib/home-content.ts: swap them for real COSISS photos when the executive supplies them. */
export function QuadMosaic() {
  const a = PHOTOS.aboutLab;
  const b = PHOTOS.codeMonitor;
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div aria-hidden="true" className="absolute -inset-3 rounded-[2.25rem] border-2 border-accent/70" />
      <div className="relative grid aspect-square grid-cols-2 gap-1 overflow-hidden rounded-[2rem] bg-border">
        <Tile index={0}>
          <Image src={a.src} alt={a.alt} fill priority sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
        </Tile>
        <Tile index={1} className="flex items-center justify-center bg-primary text-primary-foreground">
          <CodeXml className="size-1/3" strokeWidth={1.5} aria-hidden="true" />
        </Tile>
        <Tile index={2} className="flex items-center justify-center bg-card text-primary">
          <Network className="size-1/3" strokeWidth={1.5} aria-hidden="true" />
        </Tile>
        <Tile index={3}>
          <Image src={b.src} alt={b.alt} fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
        </Tile>
      </div>
    </div>
  );
}

function Tile({ index, className = "", children }: { index: number; className?: string; children: React.ReactNode }) {
  return (
    <div className={`anim-tile relative overflow-hidden ${className}`} style={{ "--i": index } as React.CSSProperties}>
      {children}
    </div>
  );
}
