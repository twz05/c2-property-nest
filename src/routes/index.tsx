import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  FileSearch,
  Handshake,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/site/empty-state";
import { InvestmentCalculator } from "@/components/site/investment-calculator";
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
import { site } from "@/config/site";
import { c2StatusLabels, propertiesQuery, propertyTypes } from "@/lib/properties";

const title = `${site.brand.name} — ${site.brand.tagline}`;
const description = site.brand.proposition;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Home,
});

const benefits = [
  "UK's dedicated C2 property platform",
  "C2-approved and C2-potential opportunities",
  "Reach serious operators and investors",
  "Secure, fast and easy to use",
  "Specialist support and guidance",
];

function Home() {
  const navigate = useNavigate();
  const { data: latest, isLoading } = useQuery(propertiesQuery({ sort: "newest" }));

  const [q, setQ] = useState("");
  const [transaction, setTransaction] = useState("any");
  const [propertyType, setPropertyType] = useState("any");
  const [status, setStatus] = useState("any");
  const [beds, setBeds] = useState("any");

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
      } as never,
    });
  };

  return (
    <>
      <section className="relative isolate surface-brand">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-28 pt-16 lg:grid-cols-[1.3fr_1fr] lg:pb-32 lg:pt-24">
          <div>
            <p className="eyebrow text-navy-foreground/70">Buy · Sell · Lease</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.06] sm:text-5xl">
              The UK's Specialist Marketplace for{" "}
              <span className="text-[color:var(--yield)]">C2</span> Children's Home Properties
            </h1>
            <p className="mt-5 max-w-xl text-base text-navy-foreground/80">
              {site.brand.proposition}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/properties">
                  <Search className="size-4" /> Search Properties
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent">
                <Link to="/list-your-property">List Your Property</Link>
              </Button>
            </div>
          </div>

          <aside className="self-start rounded-xl border border-navy-foreground/15 bg-navy-foreground/5 p-6 backdrop-blur">
            <h2 className="font-display text-base font-bold">Why Choose {site.brand.name}?</h2>
            <ul className="mt-4 space-y-3 text-sm text-navy-foreground/85">
              {benefits.map((b) => (
                <li key={b} className="flex gap-2.5">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-[color:var(--yield)]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-20 max-w-7xl px-4">
        <form onSubmit={runSearch} className="panel p-4 shadow-sm sm:p-6" aria-label="Property search">
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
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
              label="Transaction"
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
              options={[["any", "Any type"], ...propertyTypes.map((t) => [t, t] as [string, string])]}
            />
            <SelectField
              label="C2 status"
              value={status}
              onChange={setStatus}
              options={[
                ["any", "Any status"],
                ...Object.entries(c2StatusLabels).map(([v, l]) => [v, l] as [string, string]),
              ]}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-32">
              <SelectField
                label="Beds"
                value={beds}
                onChange={setBeds}
                options={[["any", "Any"], ...[3, 4, 5, 6].map((n) => [String(n), `${n}+`] as [string, string])]}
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

      <section className="mt-12 border-y border-border bg-accent">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4">
          {site.stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-accent-foreground/70">{s.label}</dt>
              <dd className="font-display text-xl font-bold text-accent-foreground">
                {s.value || site.statsPlaceholder}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">Latest C2 Properties</h2>
            <Link
              to="/properties"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View all properties
            </Link>
          </div>
          <div className="mt-6">
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div key={i} className="panel h-72 animate-pulse bg-secondary/60" />
                ))}
              </div>
            ) : latest && latest.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {latest.slice(0, 4).map((p) => (
                  <ListingCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing added at the moment"
                body="No properties have been published yet. When advertisers list C2 property it will appear here."
                action={
                  <Button asChild>
                    <Link to="/list-your-property">List the first property</Link>
                  </Button>
                }
              />
            )}
          </div>
        </div>

        <div className="space-y-4">
          <RailCard
            icon={Handshake}
            title="Are you a Children's Home Operator?"
            body="Register to save searches, favourite properties and enquire directly with advertisers."
            to="/operators"
            cta="Join as Operator"
          />
          <RailCard
            icon={Building2}
            title="List Your Property"
            body="Put your property in front of registered operators, investors and agents."
            to="/list-your-property"
            cta="List Now"
          />
          <RailCard
            icon={FileSearch}
            title="C2 Property Valuation"
            body="Request an indicative estimate. This is a guide only and is not a formal valuation."
            to="/pricing"
            cta="Get Your Estimate"
          />
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <h2 className="font-display text-2xl font-bold">How it works</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <Steps
              heading="For operators"
              steps={[
                ["Search", "Filter by C2 status, region, beds and capacity."],
                ["Review details", "Check planning status, documents and terms."],
                ["Enquire", "Send a qualified enquiry straight to the advertiser."],
              ]}
            />
            <Steps
              heading="For advertisers"
              steps={[
                ["Create account", "Register as a landlord, investor, developer or agent."],
                ["Submit listing", "Add facts, media and documents, then submit for review."],
                ["Receive enquiries", "Manage qualified enquiries from your dashboard."],
              ]}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-primary">Illustrative only</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Indicative yield calculator</h2>
          <p className="mt-4 text-sm text-muted-foreground">
            Enter your own figures to see an illustrative gross and net yield. This is not financial
            advice and does not account for voids, fees, tax or finance costs.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              [ShieldCheck, "Address privacy: only an approximate location is shown publicly"],
              [ClipboardList, "Declared planning status shown on every listing"],
              [Sparkles, "Built for operators and investors, not general homebuyers"],
            ].map(([Icon, text]) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <li key={text as string} className="flex gap-3">
                  <I className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{text as string}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <InvestmentCalculator />
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="rounded-2xl surface-brand px-6 py-12 text-center sm:px-12">
          <h2 className="font-display text-2xl font-bold">
            Got a property that could work as a children's home?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-foreground/75">
            Create a free account, submit your listing and our team reviews it before publication.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/auth">
                Create an account <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link to="/pricing">View packages</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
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
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="mt-1.5 w-full capitalize">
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

function RailCard({
  icon: Icon,
  title: cardTitle,
  body,
  to,
  cta,
}: {
  icon: typeof Handshake;
  title: string;
  body: string;
  to: "/operators" | "/list-your-property" | "/pricing";
  cta: string;
}) {
  return (
    <div className="panel p-5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon className="size-4.5" />
      </span>
      <h3 className="mt-3 font-display text-base font-semibold">{cardTitle}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
      <Button asChild size="sm" className="mt-4">
        <Link to={to}>{cta}</Link>
      </Button>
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
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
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
