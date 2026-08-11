import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listingPackages, membershipPlans } from "@/config/payments";
import { site } from "@/config/site";

const title = `Listing prices & packages | ${site.brand.name}`;
const description =
  "Advertise a C2 children's home property from £99. Standard, Featured and Homepage Featured packages for landlords, investors, developers and agents.";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PricingPage,
});

const packages = listingPackages.map((p) => ({
  name: p.name,
  price: p.price,
  term: `for ${p.period}`,
  featured: "highlight" in p ? Boolean(p.highlight) : false,
  features: p.features,
}));

const extras = [
  ["Qualified operator lead", "£250 per lead"],
  ["Introduction fee on lease agreed", "£500 – £5,000"],
  ["C2 feasibility report", "£495 – £1,500"],
  ["Lease negotiation service", "One month's rent"],
  ["Planning consultant introduction", "Referral fee"],
  ["Investor valuation report", "From £350"],
];

function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow text-primary">Advertise</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Listing packages</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        One flat fee per property — no commission on sale. Every package puts your property in front
        of registered children's home operators and C2 investors.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {packages.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-xl border p-6 ${
              p.featured ? "border-primary bg-card shadow-lg" : "border-border bg-card"
            }`}
          >
            {p.featured && <p className="eyebrow text-primary">Most popular</p>}
            <h2 className="mt-1 text-lg font-semibold">{p.name}</h2>
            <p className="mt-3">
              <span className="font-display text-3xl font-bold">{p.price}</span>{" "}
              <span className="text-sm text-muted-foreground">{p.term}</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6" variant={p.featured ? "default" : "outline"}>
              <Link to="/list-your-property">Choose {p.name}</Link>
            </Button>
          </div>
        ))}
      </div>

      <h2 className="mt-16 text-2xl font-bold">Operator memberships</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Monthly membership for children's home operators and care providers.
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
        {membershipPlans.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col rounded-xl border p-6 ${
              "highlight" in m && m.highlight
                ? "border-primary bg-card shadow-lg"
                : "border-border bg-card"
            }`}
          >
            <h3 className="text-lg font-semibold">{m.name}</h3>
            <p className="mt-3">
              <span className="font-display text-3xl font-bold">{m.price}</span>{" "}
              <span className="text-sm text-muted-foreground">{m.period}</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {m.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              asChild
              className="mt-6"
              variant={"highlight" in m && m.highlight ? "default" : "outline"}
            >
              <Link to="/operators">Subscribe to {m.name}</Link>
            </Button>
          </div>
        ))}
      </div>

      <h2 className="mt-16 text-2xl font-bold">Additional services</h2>
      <div className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {extras.map(([name, price]) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
            <span className="text-sm font-medium">{name}</span>
            <span className="text-sm text-muted-foreground">{price}</span>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-muted-foreground">{site.vatNote}</p>
    </div>
  );
}
