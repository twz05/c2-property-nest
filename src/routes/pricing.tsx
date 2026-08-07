import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "Listing prices & packages | C2 Property Exchange UK";
const description =
  "Advertise a C2 children's home property from £99. Basic, Premium and Professional packages for landlords, investors, developers and agents.";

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

const packages = [
  {
    name: "Basic listing",
    price: "£99",
    term: "for 3 months",
    features: [
      "Up to 12 photos",
      "Full property description",
      "Planning status badge",
      "Enquiry contact form",
    ],
  },
  {
    name: "Premium listing",
    price: "£299",
    term: "for 6 months",
    featured: true,
    features: [
      "Everything in Basic",
      "Featured placement in search",
      "Video tour and floor plans",
      "Investment calculator on listing",
      "Priority ranking for 30 days",
    ],
  },
  {
    name: "Professional",
    price: "£499–£999",
    term: "per campaign",
    features: [
      "Multiple properties",
      "Homepage feature slot",
      "Newsletter promotion to operators",
      "Dedicated account contact",
      "For developers, conversion firms and agents",
    ],
  },
];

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

      <h2 className="mt-16 text-2xl font-bold">Additional services</h2>
      <div className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {extras.map(([name, price]) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
            <span className="text-sm font-medium">{name}</span>
            <span className="text-sm text-muted-foreground">{price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
