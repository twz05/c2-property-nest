import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Info,
  Mail,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useId, useState } from "react";
import heroImage from "@/assets/hero-property.jpg";
import { AdvertSlot } from "@/components/site/advert-slot";
import { EmptyState } from "@/components/site/empty-state";
import { ListingCard } from "@/components/site/listing-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { legal } from "@/config/legal";
import { site } from "@/config/site";
import {
  newsletterSegments,
  subscribeToNewsletter,
  type NewsletterSegment,
} from "@/lib/newsletter";
import { foundingStatusQuery } from "@/lib/founding";
import { c2StatusLabels, propertiesQuery, propertyTypes } from "@/lib/properties";

const title = `C2 Property Connect — UK Children's Home Property`;
const description =
  "Discover specialist care and supported-housing property, operators, sourcers, landlords and professional services in one UK marketplace.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const founding = useQuery(foundingStatusQuery());
  const { data: latest, isLoading } = useQuery(propertiesQuery({ sort: "newest" }));

  const [q, setQ] = useState("");
  const [transaction, setTransaction] = useState("any");
  const [propertyType, setPropertyType] = useState("any");
  const [status, setStatus] = useState("any");
  const [beds, setBeds] = useState("any");
  const [capacity, setCapacity] = useState("any");

  const runSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/properties",
      search: {
        ...(q ? { q } : {}),
        ...(transaction !== "any" ? { transaction } : {}),
        ...(propertyType !== "any" ? { propertyType } : {}),
        ...(status !== "any" ? { status } : {}),
        ...(beds !== "any" ? { beds: Number(beds) } : {}),
        ...(capacity !== "any" ? { capacity: Number(capacity) } : {}),
      } as never,
    });
  };

  const featured = (latest ?? []).filter((p) => p.featured);
  const newest = latest ?? [];

  return (
    <>
      {/* Hero */}
      <section className="property-hero relative isolate">
        <img
          src={heroImage}
          alt="British residential architecture — illustrative image, not an advertised property"
          width={1920}
          height={1088}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="property-hero-shade absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 text-navy-foreground lg:py-16">
          <p className="eyebrow text-navy-foreground/80">Specialist UK property</p>
          <h1 className="mt-4 font-semibold">
            C2 Property Connect
          </h1>
          <p className="mt-5 max-w-xl text-base text-navy-foreground/80 sm:text-lg">
            The specialist property marketplace for children’s homes. Discover properties for sale or lease and connect with owners, operators and specialist professionals across the UK.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/properties">
                <Search className="size-4" /> Browse Properties
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-navy-foreground/60 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground">
              <Link to="/list-your-property">List a Property</Link>
            </Button>

          </div>
        </div>
      </section>

      {/* Search panel */}
      <section className="property-search">
        <form
          onSubmit={runSearch}
          className="mx-auto max-w-7xl px-4 py-6"
          aria-label="Specialist property search"
        >
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <Label htmlFor="q">Location or postcode</Label>
              <Input
                id="q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Town, county or outward postcode"
                className="mt-1.5"
              />
            </div>
            <SelectField
              label="Listing type"
              value={transaction}
              onChange={setTransaction}
              options={[
                ["any", "Buy or lease"],
                ["sale", "Buy"],
                ["lease", "Lease"],
              ]}
            />
            <SelectField
              label="Property type"
              value={propertyType}
              onChange={setPropertyType}
              options={[
                ["any", "Any type"],
                ...propertyTypes.map((t) => [t, t] as [string, string]),
              ]}
            />
            <SelectField
              label="Planning / use class"
              value={status}
              onChange={setStatus}
              options={[
                ["any", "Any status"],
                ...Object.entries(c2StatusLabels).map(([v, l]) => [v, l] as [string, string]),
              ]}
            />
            <SelectField
              label="Bedrooms"
              value={beds}
              onChange={setBeds}
              options={[
                ["any", "Any"],
                ...[3, 4, 5, 6, 8].map((n) => [String(n), `${n}+`] as [string, string]),
              ]}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-44">
              <SelectField
                label="Service-user places"
                value={capacity}
                onChange={setCapacity}
                options={[
                  ["any", "Any"],
                  ...[1, 2, 3, 4, 6, 8].map((n) => [String(n), `${n}+`] as [string, string]),
                ]}
              />
            </div>
            <Button type="submit" size="lg" className="min-h-11">
              <Search className="size-4" /> Search
            </Button>
            <Button asChild type="button" variant="outline" size="lg" className="min-h-11">
              <Link to="/properties">More filters</Link>
            </Button>
          </div>
        </form>
      </section>

      {/* New marketplace disclaimer */}
      {newest.length > 0 && newest.length < 20 ? (
        <section className="mx-auto mt-10 max-w-7xl px-4">
          <div className="flex items-start gap-3 border-l-2 border-primary bg-secondary p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-5 shrink-0" />
            <p>
              <strong>We&apos;re building our database.</strong> New properties are being added. Please check back as more listings go live.
            </p>
          </div>
        </section>
      ) : null}

      {/* Featured */}
      {featured.length > 0 && <section className="mx-auto max-w-7xl border-b border-border px-4 py-10">
        <SectionHead
          eyebrow="Featured"
          heading="Featured opportunities"
          action={{ to: "/properties", label: "View all properties" }}
        />
        <div className="mt-6">
          {isLoading ? (
            <Skeletons />
          ) : featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.slice(0, 3).map((p) => (
                <ListingCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No featured listings yet"
              body="Featured placements appear here as advertisers upgrade their listings."
              action={
                <Button asChild>
                  <Link to="/pricing">See listing memberships</Link>
                </Button>
              }
            />
          )}
        </div>
      </section>

      }

      {/* Latest */}
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <SectionHead
            eyebrow="Latest"
            heading="Recently added properties"
            action={{ to: "/properties", label: "Browse the marketplace" }}
          />
          <div className="mt-6">
            {isLoading ? (
              <Skeletons />
            ) : newest.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {newest.slice(0, 6).map((p) => (
                  <ListingCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing added at the moment"
                body="No properties have been published yet. When advertisers list specialist property it will appear here."
                action={
                  <Button asChild>
                    <Link to="/list-your-property">List the first property</Link>
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </section>

      <AdvertSlot placement="homepage" className="py-4" />

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <div><p className="eyebrow text-muted-foreground">Beyond the listing</p><h2 className="mt-2 text-2xl font-semibold">Specialist support</h2><p className="mt-3 text-sm text-muted-foreground">Property information, professional advice and appraisal tools for the care-property market.</p></div>
          <div>
            <Link to="/services" className="editorial-link"><div><h3 className="text-lg font-semibold">Professional services</h3><p className="mt-1 text-sm text-muted-foreground">Find planning consultants, solicitors, surveyors and care-sector advisers.</p></div><ArrowRight className="mt-1 size-5 shrink-0 text-primary" /></Link>
            <Link to="/guides" className="editorial-link"><div><h3 className="text-lg font-semibold">Planning and property resources</h3><p className="mt-1 text-sm text-muted-foreground">C2 use class, operator requirements and property considerations.</p></div><ArrowRight className="mt-1 size-5 shrink-0 text-primary" /></Link>
            <Link to="/deal-calculator" className="editorial-link"><div><h3 className="text-lg font-semibold">Deal calculator</h3><p className="mt-1 text-sm text-muted-foreground">Model purchase costs, finance, rental income and cash flow.</p></div><ArrowRight className="mt-1 size-5 shrink-0 text-primary" /></Link>
            <p className="border-t border-border pt-4 text-xs text-muted-foreground">{legal.professional} Calculator estimates are not financial, tax, planning or legal advice.</p>
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_1.6fr]"><h2 className="text-xl font-semibold">A straightforward marketplace</h2><p className="text-sm leading-relaxed text-muted-foreground">Browse properties for sale or lease. Sign in to open a listing, with full details and enquiry access subject to membership. Advertisers submit property information and photographs for review before publication. Owners and interested members agree any transaction directly.</p></div>
      </section>

      {/* Newsletter */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow text-muted-foreground">Newsletter</p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Property updates
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              New listings, professional directory additions and platform updates.
              Unsubscribe in one click; we never sell your details.
            </p>
          </div>
          <NewsletterSignup />
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10">
          <div><h2 className="text-2xl font-semibold">Advertise to a specialist market</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Submit your property for review and reach operators, investors and care-property professionals.</p>
          {founding.data?.open ? <p className="mt-3 text-sm font-semibold text-primary">Founding offer: {founding.data.remaining} of {founding.data.limit} free listing places remain.</p> : null}</div>
          <Button asChild><Link to="/list-your-property">List a property <ArrowRight className="size-4" /></Link></Button>
        </div>
      </section>

      {/* Trust / disclaimer */}
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <div className="border-b border-border py-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="font-display text-sm font-bold">Important — how we operate</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {legal.positioning}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [segment, setSegment] = useState<NewsletterSegment>("investor");
  const [done, setDone] = useState(false);

  const subscribe = useMutation({
    mutationFn: () => subscribeToNewsletter({ email, segment, source: "homepage" }),
    onSuccess: () => setDone(true),
    onError: () => toast.error("Could not subscribe right now — please try again."),
  });

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (email.includes("@")) subscribe.mutate();
      }}
    >
      <Label htmlFor="newsletter-email">Email address</Label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <Input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.co.uk"
          className="min-w-48 flex-1"
        />
        <Button type="submit" disabled={subscribe.isPending}>
          <Mail className="size-4" /> {subscribe.isPending ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      <div className="mt-3">
        <Label htmlFor="newsletter-segment" className="text-xs">
          I am a…
        </Label>
        <Select value={segment} onValueChange={(v) => setSegment(v as NewsletterSegment)}>
          <SelectTrigger id="newsletter-segment" className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {newsletterSegments.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {done
          ? "Thanks — you'll receive the next monthly edition."
          : "Manage your preferences any time from your account."}
      </p>
    </form>
  );
}

function SectionHead({
  eyebrow,
  heading,
  action,
}: {
  eyebrow: string;
  heading: string;
  action?: { to: "/properties" | "/pricing"; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow text-muted-foreground">{eyebrow}</p>
        <h2 className="mt-1 font-display text-2xl font-bold">{heading}</h2>
        
      </div>
      {action ? (
        <Link to={action.to} className="text-sm font-semibold text-primary hover:underline">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

function Skeletons() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="panel h-72 animate-pulse bg-secondary/60" />
      ))}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-label={label} className="mt-1.5 w-full capitalize">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, l]) => (
            <SelectItem key={v} value={v} className="capitalize">
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

