import { ChevronLeft, ChevronRight, EyeOff, ImageOff, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/lib/property-images";

interface Props {
  images: GalleryImage[];
  title: string;
  isLoading?: boolean;
  discreetLocked?: boolean;
}

export function PropertyGallery({ images, title, isLoading, discreetLocked = false }: Props) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const count = images.length;
  const go = useCallback(
    (delta: number) => setIndex((i) => (count === 0 ? 0 : (i + delta + count) % count)),
    [count],
  );

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, go]);

  if (isLoading) {
    return <div className="panel aspect-[4/3] md:aspect-[3/2] animate-pulse bg-secondary/60" />;
  }

  if (count === 0) {
    return (
      <div className="panel flex aspect-[4/3] md:aspect-[3/2] flex-col items-center justify-center gap-2 bg-secondary text-muted-foreground">
        <ImageOff className="size-7" />
        <span className="text-sm">No photos added yet</span>
      </div>
    );
  }

  const current = images[Math.min(index, count - 1)];
  if (!current) return null;

  return (
    <div>
      <div className="panel relative aspect-[4/3] md:aspect-[3/2] max-h-[55vh] overflow-hidden bg-secondary">
        <img
          src={current.url}
          alt={`${title}, photo ${index + 1} of ${count}`}
          className={cn(
            "size-full object-cover transition duration-300",
            discreetLocked && "scale-105 blur-xl brightness-75 select-none",
          )}
        />

        {discreetLocked ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/45 p-6 text-center backdrop-blur-sm">
            <span className="flex size-11 items-center justify-center rounded-full bg-background/90 text-primary shadow-sm">
              <EyeOff className="size-5" />
            </span>
            <p className="mt-3 font-display text-base font-semibold text-foreground">
              Discreet / Off-Market Listing
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Exterior photos and exact postcode are protected. Accept the 1-click digital NDA below
              to reveal full imagery.
            </p>
          </div>
        ) : null}

        {count > 1 ? (
          <>
            <GalleryButton className="left-3" label="Previous photo" onClick={() => go(-1)}>
              <ChevronLeft className="size-5" />
            </GalleryButton>
            <GalleryButton className="right-3" label="Next photo" onClick={() => go(1)}>
              <ChevronRight className="size-5" />
            </GalleryButton>
          </>
        ) : null}

        {!discreetLocked ? (
          <Button variant="outline" size="icon"
            type="button"
            onClick={() => setFullscreen(true)}
            aria-label="View photo full screen"
            className="absolute right-3 top-3 rounded-md bg-background/90 p-2 text-foreground shadow-sm transition hover:bg-background"
          >
            <Maximize2 className="size-4" />
          </Button>
        ) : null}

        <span className="absolute bottom-3 right-3 rounded-md bg-foreground/80 px-2 py-1 text-xs font-semibold text-background">
          {index + 1} / {count}
        </span>
      </div>

      {count > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <Button variant="ghost"
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "h-16 w-24 shrink-0 overflow-hidden p-0 rounded-md border-2 transition",
                i === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <img src={img.url} alt="" className="size-full object-cover" loading="lazy" />
            </Button>
          ))}
        </div>
      ) : null}

      {fullscreen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
        >
          <Button variant="outline" size="icon"
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Close gallery"
            className="absolute right-4 top-4 rounded-md bg-background/90 p-2"
          >
            <X className="size-5" />
          </Button>
          <img
            src={current.url}
            alt={`${title}, photo ${index + 1} of ${count}`}
            className="max-h-full max-w-full object-contain"
          />
          {count > 1 ? (
            <>
              <GalleryButton className="left-4" label="Previous photo" onClick={() => go(-1)}>
                <ChevronLeft className="size-5" />
              </GalleryButton>
              <GalleryButton className="right-4" label="Next photo" onClick={() => go(1)}>
                <ChevronRight className="size-5" />
              </GalleryButton>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function GalleryButton({
  className,
  label,
  onClick,
  children,
}: {
  className?: string;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button variant="outline" size="icon"
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-10 -translate-y-1/2 rounded-md bg-background/90 p-2 text-foreground shadow-sm transition hover:bg-background",
        className,
      )}
    >
      {children}
    </Button>
  );
}
