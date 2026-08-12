import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { advertsQuery, type AdvertPlacement } from "@/lib/directory";
import { cn } from "@/lib/utils";

/** Renders the highest-priority active advert for a placement, if any. */
export function AdvertSlot({
  placement,
  className,
}: {
  placement: AdvertPlacement;
  className?: string;
}) {
  const { data } = useQuery(advertsQuery(placement));
  const advert = data?.[0];
  if (!advert) return null;

  const track = () => {
    void supabase
      .from("adverts")
      .update({ clicks: advert.clicks + 1 })
      .eq("id", advert.id);
  };

  return (
    <aside className={cn("mx-auto w-full max-w-7xl px-4", className)}>
      <a
        href={advert.target_url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={track}
        className="group flex items-center gap-4 overflow-hidden rounded-xl border border-border bg-secondary/40 p-4 transition-colors hover:border-primary/40"
      >
        {advert.image_url ? (
          <img
            src={advert.image_url}
            alt=""
            loading="lazy"
            className="hidden h-20 w-32 shrink-0 rounded-lg object-cover sm:block"
          />
        ) : null}
        <div className="min-w-0">
          <p className="eyebrow text-muted-foreground">Advertisement</p>
          <p className="mt-1 font-display text-base font-bold text-foreground">{advert.title}</p>
          {advert.body ? (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{advert.body}</p>
          ) : null}
        </div>
        <ExternalLink className="ml-auto hidden size-4 shrink-0 text-muted-foreground group-hover:text-primary sm:block" />
      </a>
    </aside>
  );
}
