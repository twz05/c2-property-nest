import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BedDouble, Car, FileText, MapPin, Trees, Users } from "lucide-react";
import { InvestmentCalculator } from "@/components/site/investment-calculator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { gbp, getListing } from "@/data/listings";
import { toast } from "sonner";

export const Route = createFileRoute("/properties/$id")({
  loader: ({ params }) => {
    const listing = getListing(params.id);
    if (!listing) throw notFound();
    return { listing };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Listing not found | C2 Property Exchange" }, { name: "robots", content: "noindex" }],
      };
    }
    const { listing } = loaderData;
    const t = `${listing.title}, ${listing.town} | C2 Property Exchange`;
    const d = `${listing.planning} · ${listing.bedrooms} bedrooms · capacity ${listing.capacity}. ${listing.summary}`;
    return {
      meta: [
        { title: t },
        { name: "description", content: d.slice(0, 155) },
        { property: "og:title", content: t },
        { property: "og:description", content: d.slice(0, 155) },
      ],
    };
  },
  component: ListingDetail,
});

function ListingDetail() {
  const { listing } = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/properties" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to search
      </Link>

      <div className="mt-4 overflow-hidden rounded-xl border border-border">
        <img
          src={listing.image}
          alt={`${listing.title} in ${listing.town}`}
          width={1200}
          height={800}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-navy text-navy-foreground hover:bg-navy">{listing.planning}</Badge>
            <Badge variant="secondary">{listing.tenure}</Badge>
            {listing.featured && (
              <Badge className="bg-yield text-yield-foreground hover:bg-yield">Featured</Badge>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{listing.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {listing.town}, {listing.postcodeArea} · {listing.localAuthority}
          </p>

          <div className="mt-6 flex flex-wrap gap-8 border-y border-border py-5">
            {listing.price && (
              <div>
                <p className="text-xs text-muted-foreground">Guide price</p>
                <p className="font-display text-2xl font-bold">{gbp(listing.price)}</p>
              </div>
            )}
            {listing.rentPcm && (
              <div>
                <p className="text-xs text-muted-foreground">Lease income</p>
                <p className="font-display text-2xl font-bold text-primary">
                  {gbp(listing.rentPcm)} <span className="text-base">pcm</span>
                </p>
              </div>
            )}
            {listing.price && listing.rentPcm && (
              <div>
                <p className="text-xs text-muted-foreground">Gross yield</p>
                <p className="font-display text-2xl font-bold text-yield">
                  {(((listing.rentPcm * 12) / listing.price) * 100).toFixed(1)}%
                </p>
              </div>
            )}
          </div>

          <p className="mt-6 text-muted-foreground">{listing.summary}</p>

          <h2 className="mt-10 text-xl font-semibold">Children's home information</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <Spec icon={BedDouble} label="Bedrooms" value={`${listing.bedrooms}`} />
            <Spec icon={Users} label="Child capacity" value={`${listing.capacity}`} />
            <Spec
              icon={Users}
              label="Staff accommodation"
              value={listing.staffAccommodation ? "Yes — sleep-in provision" : "Not provided"}
            />
            <Spec icon={Car} label="Parking" value={listing.parking} />
            <Spec icon={Trees} label="Garden" value={listing.garden} />
            <Spec icon={MapPin} label="Local authority" value={listing.localAuthority} />
          </dl>

          <h2 className="mt-10 text-xl font-semibold">Ofsted suitability notes</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {listing.ofstedNotes.map((n: string) => (
              <li key={n} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                {n}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-xl font-semibold">Documents</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {listing.documents.map((d: string) => (
              <span
                key={d}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm"
              >
                <FileText className="size-4 text-primary" /> {d}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Floor plans, planning documents and photo packs are released to verified operators and
            investors on enquiry.
          </p>

          <div className="mt-10">
            <InvestmentCalculator
              defaultPrice={listing.price ?? 250000}
              defaultRent={listing.rentPcm ?? 4000}
            />
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <form
            className="rounded-xl border border-border bg-card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Enquiry sent", {
                description: "The advertiser will be in touch with the full address and documents.",
              });
              (e.target as HTMLFormElement).reset();
            }}
          >
            <h2 className="text-lg font-semibold">Enquire about this property</h2>
            <p className="mt-1 text-xs text-muted-foreground">Reference {listing.id.toUpperCase()}</p>

            <div className="mt-4 space-y-3">
              <div>
                <Label htmlFor="name" className="text-xs">
                  Name
                </Label>
                <Input id="name" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="org" className="text-xs">
                  Organisation
                </Label>
                <Input id="org" placeholder="Operator, investor or agent" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email" className="text-xs">
                  Email
                </Label>
                <Input id="email" type="email" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="msg" className="text-xs">
                  Message
                </Label>
                <Textarea
                  id="msg"
                  rows={3}
                  className="mt-1"
                  defaultValue="Please send the full address, floor plans and planning documents."
                />
              </div>
            </div>

            <Button type="submit" className="mt-4 w-full">
              Send enquiry
            </Button>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Enquiries are qualified before release. Operators on a Professional membership get
              direct landlord contact details.
            </p>
          </form>
        </aside>
      </div>
    </div>
  );
}

function Spec({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-card p-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div>
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}
