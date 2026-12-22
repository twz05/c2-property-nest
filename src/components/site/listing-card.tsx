import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Bath, BedDouble, CalendarCheck2, ImageOff, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/site/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { formatLastConfirmed, getAvailabilityStatus } from "@/lib/availability";
import { priceLabel, type PropertyRow } from "@/lib/properties";
import { propertyImagesQuery } from "@/lib/property-images";

export function ListingCard({ property }: { property: PropertyRow }) {
  const images = useQuery(propertyImagesQuery(property.id));
  const { user } = useAuth();
  const cover = property.cover_image_url ?? images.data?.[0]?.url ?? null;
  const photoCount = images.data?.length ?? 0;

  const linkProps = user
    ? ({ to: "/properties/$id", params: { id: property.slug } } as const)
    : ({ to: "/auth", search: { next: `/properties/${property.slug}` } } as const);

  return (
    <article className="panel group overflow-hidden transition-colors hover:border-primary">
      <Link
        {...linkProps}
        className="block focus-visible:outline-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-[3/2] bg-secondary">
          {cover ? (
            <img
              src={cover}
              alt={`${property.title}, ${property.town}`}
              loading="lazy"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageOff className="size-6" />
              <span className="text-xs">No photo added yet</span>
            </div>
          )}
          {photoCount > 1 ? (
            <span className="absolute bottom-3 right-3 rounded-md bg-foreground/80 px-2 py-1 text-[11px] font-semibold text-background">
              {photoCount} photos
            </span>
          ) : null}
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <StatusBadge status={property.c2_status} className="bg-background/95" />
            {getAvailabilityStatus(property) === "under_offer" ? (
              <span className="inline-flex items-center rounded-md border border-amber-500/40 bg-amber-100/95 px-2 py-1 text-[11px] font-semibold text-amber-900">
                Under offer
              </span>
            ) : null}
            {property.featured ? (
              <span className="inline-flex items-center rounded-md border border-primary/25 bg-primary px-2 py-1 text-[11px] font-semibold text-primary-foreground">
                Featured
              </span>
            ) : null}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-xl font-semibold tabular-nums">{priceLabel(property)}</p>
            <span className="text-xs font-medium text-muted-foreground">
              {property.transaction === "lease" ? "To lease" : "For sale"}
            </span>
          </div>
          <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-snug">{property.title}</h3>
          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" /> {property.town}, {property.outward_postcode}
          </p>
          {property.summary ? (
            <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{property.summary}</p>
          ) : null}
          <dl className="mt-4 flex flex-wrap gap-5 border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <BedDouble className="size-3.5" /> {property.bedrooms} beds
            </span>
            <span className="flex items-center gap-1.5">
              <Bath className="size-3.5" /> {property.bathrooms} baths
            </span>
            {property.capacity ? (
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" /> up to {property.capacity} children
              </span>
            ) : null}
          </dl>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarCheck2 className="size-3.5 shrink-0 text-primary" />
            {formatLastConfirmed(property)}
          </p>
          <p className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm font-semibold text-primary">View property <ArrowUpRight className="size-3.5" aria-hidden="true" /></p>
        </div>
      </Link>
    </article>
  );
}
