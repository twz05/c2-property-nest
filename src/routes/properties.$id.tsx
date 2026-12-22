import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bath, BedDouble, CalendarCheck2, MapPin, Ruler, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdvertSlot } from "@/components/site/advert-slot";
import { EmptyState } from "@/components/site/empty-state";
import { PropertyGallery } from "@/components/site/property-gallery";
import { StatusBadge } from "@/components/site/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UpgradeGate } from "@/components/site/upgrade-gate";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { useMembership } from "@/hooks/use-membership";
import { supabase } from "@/integrations/supabase/client";
import {
  availabilityLabels,
  canAcceptFreshEnquiry,
  formatLastConfirmed,
  getAvailabilityStatus,
} from "@/lib/availability";
import { gbp, priceLabel, propertyBySlugQuery } from "@/lib/properties";
import { propertyImagesQuery } from "@/lib/property-images";

export const Route = createFileRoute("/properties/$id")({
  staticData: { sitemap: true },
  loader: async ({ context, params }) => {
    try {
      const property = await context.queryClient.ensureQueryData(propertyBySlugQuery(params.id));
      return { property };
    } catch {
      return { property: null };
    }
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.property;
    const place = p ? [p.town, p.county].filter(Boolean).join(", ") : "";
    const t = p
      ? `${p.title}${place ? `, ${place}` : ""} | ${site.brand.name}`.slice(0, 65)
      : `Property ${params.id} | ${site.brand.name}`;
    const d = p
      ? `${p.title}${place ? ` in ${place}` : ""}. ${p.transaction === "lease" ? "Available to lease" : "For sale"}${p.bedrooms ? `, ${p.bedrooms} bedrooms` : ""}${p.capacity ? `, ${p.capacity} places` : ""}. ${(p.summary ?? p.description ?? "").replace(/\s+/g, " ").trim()}`.slice(
          0,
          158,
        )
      : site.brand.proposition;

    const url = `https://c2propertyconnect.co.uk/properties/${params.id}`;
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(p?.cover_image_url?.startsWith("https://") ? [
          { property: "og:image", content: p.cover_image_url },
          { name: "twitter:image", content: p.cover_image_url },
        ] : []),
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "RealEstateListing",
                name: p.title,
                description: d,
                url,
                ...(place
                  ? {
                      address: {
                        "@type": "PostalAddress",
                        addressLocality: p.town,
                        addressRegion: p.county ?? undefined,
                        addressCountry: "GB",
                      },
                    }
                  : {}),

                ...(p.price
                  ? {
                      offers: {
                        "@type": "Offer",
                        price: p.price,
                        priceCurrency: "GBP",
                        availability: "https://schema.org/InStock",
                      },
                    }
                  : {}),
                ...(p.bedrooms ? { numberOfRooms: p.bedrooms } : {}),
              }),
            },
          ]
        : [],
    };
  },
  component: PropertyDetail,
});


function Gallery({ propertyId, title }: { propertyId: string; title: string }) {
  const images = useQuery(propertyImagesQuery(propertyId));
  return <PropertyGallery images={images.data ?? []} title={title} isLoading={images.isLoading} />;
}

function PropertyDetail() {
  const { id } = Route.useParams();
  const { data: property, isLoading } = useQuery(propertyBySlugQuery(id));
  const membership = useMembership();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="panel h-96 animate-pulse bg-secondary/60" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Property not found"
          body="This listing is no longer published, or the link is incorrect."
          action={
            <Button asChild>
              <Link to="/properties">Back to search</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const isOwner = Boolean(user && property.owner_id && property.owner_id === user.id);
  const unlocked = membership.canViewFullDetails || isOwner;
  const availability = getAvailabilityStatus(property);
  const enquiriesOpen = canAcceptFreshEnquiry(property);
  const canEnquire = enquiriesOpen && membership.canEnquire && !membership.loading;

  const annualRent = property.rent_pcm ? Number(property.rent_pcm) * 12 : null;
  const grossYield =
    annualRent && property.price ? (annualRent / Number(property.price)) * 100 : null;

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-10 pb-24 lg:pb-10">
      <nav className="text-sm text-muted-foreground">
        <Link to="/properties" className="hover:underline">
          Properties
        </Link>{" "}
        / <span>{property.town}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,22rem)]">
        <div className="min-w-0">

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={property.c2_status} />
            <span className="rounded-md border border-border bg-secondary px-2 py-1 text-xs font-semibold">
              {property.transaction === "lease" ? "To lease" : "For sale"}
            </span>
            <span
              className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                availability === "available"
                  ? "border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : availability === "under_offer"
                    ? "border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
              }`}
            >
              {availabilityLabels[availability]}
            </span>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarCheck2 className="size-3.5 text-primary" />
            {formatLastConfirmed(property)}
          </p>

          <h1 className="mt-3 break-words font-display text-2xl font-semibold sm:text-3xl">
            {property.title}
          </h1>

          <p className="mt-2 flex items-center gap-1.5 text-base text-muted-foreground">
            <MapPin className="size-4" /> {property.town}, {property.outward_postcode}
            {property.local_authority ? `, ${property.local_authority}` : ""}
          </p>
          <p className="mt-3 font-display text-2xl font-semibold text-primary sm:text-3xl">
            {priceLabel(property)}
          </p>

          <div className="mt-5">
            <Gallery propertyId={property.id} title={property.title} />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-5 sm:grid-cols-4">
            <Fact icon={BedDouble} label="Bedrooms" value={String(property.bedrooms)} />
            <Fact icon={Bath} label="Bathrooms" value={String(property.bathrooms)} />
            <Fact
              icon={Users}
              label="Potential capacity"
              value={property.capacity ? `${property.capacity} children` : "Not stated"}
            />
            <Fact
              icon={Ruler}
              label="Floor area"
              value={property.floor_area_sqft ? `${property.floor_area_sqft} sq ft` : "Not stated"}
            />
          </dl>

          {property.summary || property.description ? (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold">Description</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                {unlocked
                  ? (property.description ?? property.summary)
                  : (property.summary ??
                    `${(property.description ?? "").slice(0, 260).trimEnd()}...`)}
              </p>
              {!unlocked ? (
                <div className="mt-4">
                  <UpgradeGate
                    compact
                    title="Full description and documents are members-only"
                    body="Connect membership unlocks the complete description, planning detail, brochures and downloads on every listing."
                  />
                </div>
              ) : null}
            </section>
          ) : null}

          <AdvertSlot placement="listing" className="mt-8 px-0" />

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Accommodation and features</h2>
            <ul className="mt-3 grid gap-2 text-base sm:grid-cols-2">
              {[
                ["Staff sleeping accommodation", property.staff_accommodation],
                ["Annex / self-contained space", property.annex],
                ["Parking", property.parking],
                ["Garden", property.garden],
                ["Vacant possession", property.vacant_possession],
                ["Floorplan available", property.floorplan_available],
                ["EPC available", property.epc_available],
                ["Planning documents available", property.planning_docs_available],
              ].map(([label, on]) => (
                <li key={label as string} className="flex justify-between border-b border-border py-2">
                  <span>{label as string}</span>
                  <span className="text-muted-foreground">{on ? "Yes" : "Not stated"}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 panel p-5">
            <h2 className="font-display text-xl font-semibold">C2 and planning</h2>
            <p className="mt-3 text-base">
              Declared status: <strong>{property.c2_status.replaceAll("_", " ")}</strong>
              {property.planning_reference
                ? unlocked
                  ? `, Reference ${property.planning_reference}`
                  : ", planning reference available to members"
                : ""}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">{site.disclaimer}</p>
          </section>

          {grossYield ? (
            <section className="mt-6 panel p-5">
              <h2 className="font-display text-xl font-semibold">Investment summary</h2>
              <p className="mt-3 text-base">
                Annual rent {gbp(annualRent ?? 0)}. Illustrative gross yield {grossYield.toFixed(1)}%
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Illustrative only. Not financial advice.
              </p>
            </section>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:h-fit">
          {isOwner ? (
            <div className="panel p-5 text-sm text-muted-foreground">
              This is your listing. Enquiries from members arrive in your Messages inbox.
            </div>
          ) : !enquiriesOpen ? (
            <div className="panel p-5 text-sm">
              <p className="font-display text-base font-semibold">
                {availability === "let_or_sold"
                  ? "This property is no longer available"
                  : "Availability is currently unconfirmed"}
              </p>
              <p className="mt-2 text-muted-foreground">
                {availability === "let_or_sold"
                  ? "This listing has been marked let/sold or withdrawn, so fresh enquiries are closed."
                  : "We are waiting for the owner to confirm current availability before opening fresh enquiries."}
              </p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link to="/properties">Browse active properties</Link>
              </Button>
            </div>
          ) : canEnquire ? (
            <EnquiryForm propertyId={property.id} />
          ) : (
            <UpgradeGate
              title="Contact this advertiser"
              body="Direct contact with the sourcer, agent or landlord, plus saved searches and property alerts, is included from Connect membership upwards."
              cta="Unlock with Connect"
            />
          )}
        </aside>

      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-background p-3 lg:hidden">
        {!enquiriesOpen ? (
          <Button asChild variant="outline" className="flex-1 min-h-11">
            <Link to="/properties">Browse active properties</Link>
          </Button>
        ) : canEnquire && !isOwner ? (
          <Button asChild className="flex-1 min-h-11">
            <a href="#enquire">Enquire</a>
          </Button>
        ) : (
          <Button asChild className="flex-1 min-h-11">
            <Link to="/pricing">Unlock contact details</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BedDouble;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Icon className="size-4" /> {label}
      </dt>
      <dd className="mt-1 text-base font-semibold">{value}</dd>
    </div>
  );
}

function EnquiryForm({ propertyId }: { propertyId: string }) {
  const [form, setForm] = useState({
    name: "",
    organisation: "",
    role: "",
    email: "",
    phone: "",
    message: "",
  });
  const [consent, setConsent] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const { error } = await supabase.from("enquiries").insert({
        property_id: propertyId,
        sender_id: auth.user?.id ?? null,
        ...form,
        preferred_contact: "email",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Enquiry sent", {
        description: "The advertiser will reply in your Messages inbox.",
      });
      setForm({ name: "", organisation: "", role: "", email: "", phone: "", message: "" });
      setConsent(false);
    },
    onError: () => toast.error("We couldn't send that enquiry. Please try again."),
  });

  return (
    <form
      id="enquire"
      className="panel p-5"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <h2 className="font-display text-lg font-semibold">Enquire about this property</h2>
      <div className="mt-4 space-y-3">
        {(
          [
            ["name", "Your name", true],
            ["organisation", "Organisation", false],
            ["role", "Your role", false],
            ["email", "Email", true],
            ["phone", "Phone", false],
          ] as [keyof typeof form, string, boolean][]
        ).map(([key, label, required]) => (
          <div key={key}>
            <Label htmlFor={key}>{label}</Label>
            <Input
              id={key}
              required={required}
              type={key === "email" ? "email" : "text"}
              maxLength={255}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="mt-1.5"
            />
          </div>
        ))}
        <div>
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            required
            rows={4}
            maxLength={1000}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            className="mt-1.5"
          />
        </div>
        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1"
            required
          />
          I consent to my details being shared with the advertiser for this enquiry.
        </label>
      </div>
      <Button type="submit" className="mt-4 w-full min-h-11" disabled={!consent || mutation.isPending}>
        {mutation.isPending ? "Sending..." : "Send enquiry"}
      </Button>
    </form>
  );
}
