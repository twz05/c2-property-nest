import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Info,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useState } from "react";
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
import { investorTiers, sellerTiers } from "@/config/payments";
import { legal } from "@/config/legal";
import { site } from "@/config/site";
import {
  newsletterSegments,
  subscribeToNewsletter,
  type NewsletterSegment,
} from "@/lib/newsletter";
import { c2StatusLabels, propertiesQuery, propertyTypes } from "@/lib/properties";

const title = `${site.brand.name} — Specialist Property Opportunities Across the UK`;
const description =
  "Discover specialist care and supported-housing property, operators, sourcers, landlords and professional services in one UK marketplace.";

export const Route = createFileRoute("/")({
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
      <section className="relative isolate">
        <img
          src={heroImage}
          alt="Large detached UK property suitable for specialist care use"
          width={1920}
          height={1088}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-[color:var(--navy)]/82" />
        <div className="relative mx-auto max-w-7xl px-4 pb-32 pt-20 text-navy-foreground lg:pb-40 lg:pt-28">
          <p className="eyebrow text-[color:var(--yield)]">Buy · Sell · Lease · Source</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Connect with Specialist Property Opportunities Across the UK
          </h1>
          <p className="mt-6 max-w-2xl text-base text-navy-foreground/80 sm:text-lg">
            Discover properties, investment opportunities, operators, sourcers, landlords and
            professional services in one specialist marketplace.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/properties">
                <Search className="size-4" /> Browse Properties
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link to="/list-your-property">List a Property</Link>
            </Button>
            <Link
              to="/auth"
              className="text-sm font-semibold text-[color:var(--yield)] underline-offset-4 hover:underline"
            >
              Join {site.brand.name} →
            </Link>
          </div>
        </div>
      </section>

      {/* Search panel */}
      <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-4">
        <form
          onSubmit={runSearch}
          className="panel-elevated p-5 sm:p-7"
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
          <div className="flex items-start gap-3 rounded-lg border border-[color:var(--yield)]/30 bg-[color:var(--yield)]/10 p-4 text-sm text-[color:var(--yield-foreground)]">
            <Info className="mt-0.5 size-5 shrink-0" />
            <p>
              <strong>We&apos;re building our database.</strong> Properties are being added every
              day. Please check back soon as more specialist opportunities go live.
            </p>
          </div>
        </section>
      ) : null}

      {/* Featured */}
      <section className="mx-auto max-w-7xl border-b border-border px-4 py-14">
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

      {/* Latest */}
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14">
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

      {/* Professional services + calculator teaser */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-14 lg:grid-cols-2">
        <div className="panel p-7">
          <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
            <Users className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold">Professional services</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Architects, planning consultants, mortgage and commercial finance brokers, Ofsted and CQC
            consultants, solicitors, surveyors and more — all specialists in care-sector property.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">{legal.professional}</p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/services">Explore the directory</Link>
          </Button>
        </div>

        <div className="panel-elevated surface-brand p-7">
          <span className="flex size-10 items-center justify-center rounded-lg bg-[color:var(--yield)] text-[color:var(--yield-foreground)]">
            <Calculator className="size-5" />
          </span>
          <p className="eyebrow mt-4 text-[color:var(--yield)]">Pro Insights</p>
          <h2 className="mt-1 font-display text-xl font-bold">AI Deal Calculator</h2>
          <p className="mt-2 text-sm text-navy-foreground/80">
            Model acquisition, conversion, finance and cash flow, stress-test every assumption, and
            get a plain-English review of the risks and the due diligence still outstanding.
          </p>
          <p className="mt-3 text-xs text-navy-foreground/60">
            Estimates only — not financial, investment, planning, tax or legal advice.
          </p>
          <Button asChild className="mt-5">
            <Link to="/pricing">
              See Pro Insights <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <SectionHead eyebrow="How it works" heading={`How ${site.brand.name} works`} />
          <div className="mt-8 grid gap-10 md:grid-cols-3">
            <Steps
              heading="Investors & operators"
              steps={[
                ["Create an account", "Register free and browse every live listing."],
                ["Upgrade to Connect", "Unlock full detail, documents and direct contact."],
                ["Analyse and enquire", "Run the numbers, then speak to the advertiser directly."],
              ]}
            />
            <Steps
              heading="Sourcers & landlords"
              steps={[
                ["Choose a listing membership", "Three listings or unlimited, monthly or annual."],
                ["Submit your property", "Photos, documents, planning, financials and lease terms."],
                ["Receive enquiries", "Registered members contact you directly — we take no cut."],
              ]}
            />
            <Steps
              heading="Professionals"
              steps={[
                ["List your firm", "Category, coverage, services and contact details."],
                ["Appear where it matters", "On relevant listings and in the directory."],
                ["Take enquiries", "Straight to your inbox, with no referral commission."],
              ]}
            />
          </div>
        </div>
      </section>

      {/* Membership benefits */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <SectionHead
          eyebrow="Membership"
          heading="Membership benefits"
          action={{ to: "/pricing", label: "Compare all plans" }}
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...investorTiers, sellerTiers[1]!].map((t) => (
            <div key={t.id} className="panel p-5">
              {t.highlight ? (
                <p className="eyebrow flex items-center gap-1.5 text-[color:var(--yield-foreground)]">
                  <Sparkles className="size-3.5" /> Popular
                </p>
              ) : null}
              <h3 className="mt-1 font-display text-base font-bold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.tagline}</p>
              <p className="mt-3 font-display text-2xl font-bold">
                £{t.monthly}
                <span className="text-sm font-medium text-muted-foreground">
                  {t.monthly === 0 ? "" : "/mo"}
                </span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                {t.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex gap-2">
                    <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-[color:var(--yield)]" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow text-muted-foreground">Newsletter</p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              New opportunities, once a month
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              New and reduced listings, market insight, new professionals and platform updates.
              Unsubscribe in one click; we never sell your details.
            </p>
          </div>
          <NewsletterSignup />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="rounded-2xl surface-brand px-6 py-12 text-center sm:px-12">
          <h2 className="font-display text-2xl font-bold">
            Got a specialist property opportunity?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-foreground/75">
            Create an account, submit your listing and our team reviews it before publication. The
            first {100} approved listings are free.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/auth">
                Create an account <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link to="/pricing">View membership</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Trust / disclaimer */}
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <div className="rounded-xl border border-border bg-card p-6">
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
      className="panel p-5"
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
        <div className="gold-rule mt-3" />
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

function Steps({ heading, steps }: { heading: string; steps: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow text-primary">{heading}</p>
      <ol className="mt-4 space-y-4">
        {steps.map(([t, b], i) => (
          <li key={t} className="flex gap-4">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full surface-gold text-xs font-bold">
              {i + 1}
            </span>
            <span>
              <span className="block text-sm font-semibold">{t}</span>
              <span className="block text-sm text-muted-foreground">{b}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
