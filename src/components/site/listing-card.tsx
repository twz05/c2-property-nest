import { Link } from "@tanstack/react-router";
import { BedDouble, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { gbp, type Listing } from "@/data/listings";

export function ListingCard({ listing }: { listing: Listing }) {
  const yieldPct =
    listing.price && listing.rentPcm ? ((listing.rentPcm * 12) / listing.price) * 100 : null;

  return (
    <Link
      to="/properties/$id"
      params={{ id: listing.id }}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-muted">
        <img
          src={listing.image}
          alt={`${listing.title} in ${listing.town}`}
          loading="lazy"
          width={1200}
          height={800}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge className="bg-navy text-navy-foreground hover:bg-navy">{listing.planning}</Badge>
          {listing.featured && (
            <Badge className="bg-yield text-yield-foreground hover:bg-yield">Featured</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {listing.town}, {listing.postcodeArea} · {listing.region}
        </p>
        <h3 className="mt-1.5 text-base font-semibold leading-snug">{listing.title}</h3>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          {listing.price && (
            <span className="font-display text-lg font-bold">{gbp(listing.price)}</span>
          )}
          {listing.rentPcm && (
            <span className="text-sm font-semibold text-primary">
              {gbp(listing.rentPcm)} pcm lease
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <BedDouble className="size-3.5" /> {listing.bedrooms} beds
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" /> {listing.capacity} child capacity
          </span>
          <span className="ml-auto rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
            {listing.tenure}
          </span>
        </div>

        {yieldPct && (
          <p className="mt-3 text-xs font-semibold text-yield">
            Indicative gross yield {yieldPct.toFixed(1)}%
          </p>
        )}
      </div>
    </Link>
  );
}
