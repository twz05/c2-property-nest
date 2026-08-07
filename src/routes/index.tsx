import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileCheck2, Handshake, Search, ShieldCheck, TrendingUp } from "lucide-react";
import heroImg from "@/assets/hero-house.jpg";
import { ListingCard } from "@/components/site/listing-card";
import { InvestmentCalculator } from "@/components/site/investment-calculator";
import { Button } from "@/components/ui/button";
import { listings } from "@/data/listings";

const title = "C2 Property Exchange UK — Children's Home Property Marketplace";
const description =
  "The UK's specialist marketplace for C2 children's home properties. Search C2 approved and C2 potential houses to buy or lease, list a property, or find an operator.";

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

function Home() {
  const featured = listings.filter((l) => l.featured);

  return (
    <>
      <section className="relative isolate overflow-hidden surface-navy">
        <img
          src={heroImg}
          alt="Detached UK house suitable for a children's home"
          width={1600}
          height={1008}
          className="absolute inset-0 -z-10 size-full object-cover opacity-25"
        />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <p className="eyebrow text-navy-foreground/70">Sale · Lease · Planning</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-6xl">
            The UK's specialist marketplace for C2 children's home properties
          </h1>
          <p className="mt-5 max-w-xl text-base text-navy-foreground/80 sm:text-lg">
            Landlords, investors and developers list C2 approved and C2 potential property.
            Registered operators find their next home — with planning status, capacity and lease
            terms shown up front.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/properties">
                Search properties <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link to="/list-your-property">List your property</Link>
            </Button>
          </div>

          <dl className="mt-14 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["Live listings", "480+"],
              ["Registered operators", "310"],
              ["Avg. lease achieved", "£4,150 pcm"],
              ["Local authorities", "94"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-navy-foreground/60">{k}</dt>
                <dd className="font-display text-2xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-primary">Latest C2 opportunities</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Featured properties this week</h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/properties">View all listings</Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Find a C2 property",
              body: "Filter by planning status, child capacity, region, rent required and purchase price.",
              to: "/properties" as const,
              cta: "Search the exchange",
            },
            {
              icon: Handshake,
              title: "Find a tenant or operator",
              body: "Put your property in front of registered children's home operators actively seeking stock.",
              to: "/list-your-property" as const,
              cta: "Advertise your property",
            },
            {
              icon: TrendingUp,
              title: "Sell your C2 investment",
              body: "Tenanted C2 assets sell on yield, not comparables. Reach the buyers who price it that way.",
              to: "/pricing" as const,
              cta: "See listing packages",
            },
          ].map((c) => (
            <div key={c.title}>
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <c.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
              <Link
                to={c.to}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
              >
                {c.cta} <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-primary">Why C2 stacks up</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            An ordinary house on an extraordinary lease
          </h2>
          <p className="mt-4 text-muted-foreground">
            A £250,000 four-bed let to a registered children's home operator on a 10-year FRI lease
            at £4,000 pcm produces £48,000 a year — a gross yield most residential landlords never
            see. Run your own numbers below.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              [ShieldCheck, "Long leases, corporate tenants, full repairing terms"],
              [FileCheck2, "Planning status stated on every listing before you enquire"],
              [TrendingUp, "Yield-first presentation built for investors, not homebuyers"],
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

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="rounded-2xl surface-navy px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Got a house that could work as a children's home?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-foreground/75">
            List it in minutes. We'll match it against operator requirements and flag whether C2
            consent is realistic in that local authority.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/list-your-property">Start a listing</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link to="/operators">Operator membership</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
