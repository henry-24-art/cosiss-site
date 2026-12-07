import type { StandInPhoto } from "../../lib/home-content";

/** Clean responsive stand-in photograph frame. No captions or placeholder labels on or over the picture.
 *  Uses native img with srcSet/sizes so local stand-in assets load sharply and report clean metrics. */
export function StandInImage({
  photo,
  aspect = "aspect-[4/3]",
  rounded = "rounded-2xl",
  className = "",
  priority = false,
}: {
  photo: StandInPhoto;
  aspect?: string;
  rounded?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-surface ${aspect} ${rounded} ${className}`}>
      {/* Pre-sized local responsive srcSet stand-in assets */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={photo.sizes}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        data-source="stand-in"
        data-subject="cosiss-campus"
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
