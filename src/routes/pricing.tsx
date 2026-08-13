import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Lock, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useStripeCheckout } from "@/hooks/use-stripe-checkout";
import {
  annualSaving,
  billingTerms,
  formatGbp,
  foundingOffer,
  investorTiers,
  professionalTiers,
  sellerTiers,
  type PlanTier,
} from "@/config/payments";
import { legal } from "@/config/legal";
import { site } from "@/config/site";

const title = `Membership & pricing | ${site.brand.name}`;
const description =
  "List one property for £20 as a one-off, or £89.99 a month for unlimited listings. Investor memberships from £29/month. Recurring until cancelled, never any commission.";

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

type Interval = "monthly" | "yearly";
type Audience = "investor" | "advertiser" | "professional";

const audiences = [
  {
    id: "investor" as const,
    label: "I'm an investor or operator",
    blurb: "Search, analyse and enquire on C2 property.",
  },
  {
    id: "advertiser" as const,
    label: "I'm advertising a property",
    blurb: "Landlords, deal sourcers and agents listing stock.",
  },
  {
    id: "professional" as const,
    label: "I'm a professional service",
    blurb: "Advisers and suppliers to the care-property market.",
  },
];

function PricingPage() {
  const [interval, setInterval] = useState<Interval>("monthly");
  const [audience, setAudience] = useState<Audience>("investor");
  const { openCheckout, closeCheckout, isOpen, checkoutElement } = useStripeCheckout();

  const startCheckout = (priceId: string) => {
    openCheckout({
      priceId,
      returnUrl: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
    });
    requestAnimationFrame(() => {
      document.getElementById("pricing-checkout")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow text-muted-foreground">Membership</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Simple membership pricing</h1>
      <div className="gold-rule mt-4" />
      <p className="mt-5 max-w-2xl text-muted-foreground">
        One membership fee — never a percentage. {site.brand.name} does not take commission from any
        transaction agreed between users.
      </p>

      <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
        <div className="flex gap-3">
          <RefreshCw className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="font-display text-base font-bold">Memberships renew automatically</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Every membership below is a recurring subscription. Your card is charged the same
              amount each month (or each year) until you cancel. Cancel any time in your dashboard —
              access continues to the end of the period you have paid for.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Check className="mt-0.5 size-5 shrink-0 text-[color:var(--yield)]" />
          <div>
            <p className="font-display text-base font-bold">
              Only one thing is a one-off: a single listing
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Listing one property costs {formatGbp(20)} as a single payment — nothing recurring. If
              you list regularly, Unlimited Listings is {formatGbp(89.99)} per month, billed until
              cancelled.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <p className="text-sm font-semibold">First, tell us who you are:</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {audiences.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAudience(a.id)}
              className={`rounded-full border px-5 py-3 text-left transition-colors ${
                audience === a.id
                  ? "border-primary/60 bg-primary/[0.06]"
                  : "border-border bg-background hover:border-primary/40 hover:bg-secondary/50"
              }`}
            >
              <p className="font-display text-sm font-bold">{a.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{a.blurb}</p>
            </button>
          ))}
        </div>
      </div>

      {audience !== "advertiser" ? (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">Show subscription prices:</span>
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            {(["monthly", "yearly"] as Interval[]).map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInterval(i)}
                className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${
                  interval === i ? "surface-navy" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {i === "yearly" ? "Billed yearly" : "Billed monthly"}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {audience === "investor" ? (
        <>
          <Section
            eyebrow="Investors & operators"
            heading="Find and analyse opportunities"
            tiers={investorTiers}
            interval={interval}
            onCheckout={startCheckout}
          />

          <div className="mt-14 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold">Register a requirement</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Tell us the region, capacity and rent ceiling you're working to. We'll match it
              against new listings and off-market stock before it goes public — and approach
              landlords in your target area on your behalf.
            </p>
            <Button asChild className="mt-5">
              <a href={`mailto:${site.contact.email}`}>Talk to the team</a>
            </Button>
          </div>
        </>
      ) : null}

      {audience === "advertiser" ? (
        <>
          <div className="mt-10 rounded-xl border border-[color:var(--yield)] bg-secondary/50 p-5">
            <p className="eyebrow text-[color:var(--yield-foreground)]">Launch offer</p>
            <p className="mt-1 font-display text-lg font-bold">{foundingOffer.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Until {foundingOffer.limit} listings have been approved, advertising a property costs
              nothing. Standard listing membership applies afterwards.
            </p>
          </div>

          <Section
            eyebrow="Deal sourcers & landlords"
            heading="Advertise your opportunities — £20 once, or £89.99 a month for unlimited"
            tiers={sellerTiers}
            interval={interval}
            onCheckout={startCheckout}
          />
        </>
      ) : null}

      {audience === "professional" ? (
        <Section
          eyebrow="Professional services"
          heading="Reach the specialist care-property market"
          tiers={professionalTiers}
          interval={interval}
          onCheckout={startCheckout}
        />
      ) : null}

      <div id="pricing-checkout" className="scroll-mt-24">
        {isOpen ? (
          <section className="mt-12 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold">Secure checkout</h2>
              <Button variant="outline" size="sm" onClick={closeCheckout}>
                Cancel
              </Button>
            </div>
            {checkoutElement}
          </section>
        ) : null}
      </div>

      <p className="mt-14 text-xs leading-relaxed text-muted-foreground">
        {site.vatNote} {legal.checkout} All memberships are recurring subscriptions that renew
        automatically until you cancel; the £20 single listing is a one-off payment only.
      </p>

    </div>
  );
}

function Section({
  eyebrow,
  heading,
  tiers,
  interval,
  onCheckout,
}: {
  eyebrow: string;
  heading: string;
  tiers: PlanTier[];
  interval: Interval;
  onCheckout: (priceId: string) => void;
}) {
  return (
    <section className="mt-14">
      <p className="eyebrow text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-1 font-display text-2xl font-bold">{heading}</h2>
      <div
        className={`mt-6 grid gap-6 ${
          tiers.length >= 3 ? "lg:grid-cols-3" : tiers.length === 2 ? "sm:grid-cols-2" : "max-w-md"
        }`}
      >
        {tiers.map((t) => (
          <TierCard key={t.id} tier={t} interval={interval} onCheckout={onCheckout} />
        ))}
      </div>
    </section>
  );
}

function TierCard({
  tier,
  interval,
  onCheckout,
}: {
  tier: PlanTier;
  interval: Interval;
  onCheckout: (priceId: string) => void;
}) {
  const oneOff = tier.billing === "one-off";
  const amount = oneOff ? tier.monthly : interval === "monthly" ? tier.monthly : tier.yearly;
  const saving = oneOff ? 0 : annualSaving(tier);
  const free = amount === 0;
  const priceId = oneOff
    ? tier.monthlyPriceId
    : interval === "monthly"
      ? tier.monthlyPriceId
      : tier.yearlyPriceId;

  return (
    <div
      className={`flex flex-col rounded-2xl border p-6 ${
        tier.highlight
          ? "border-[color:var(--yield)] bg-card shadow-[0_24px_60px_-32px_color-mix(in_oklab,var(--navy)_45%,transparent)]"
          : "border-border bg-card"
      }`}
    >
      {tier.badge ? (
        <p className="eyebrow flex items-center gap-1.5 text-[color:var(--yield-foreground)]">
          <Sparkles className="size-3.5" /> {tier.badge}
        </p>
      ) : null}

      <span
        className={`mt-1 inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
          free
            ? "bg-secondary text-muted-foreground"
            : oneOff
              ? "bg-secondary text-foreground"
              : "bg-primary/10 text-primary"
        }`}
      >
        {free ? "Free forever" : oneOff ? "One-off payment" : "Recurring subscription"}
      </span>

      <h3 className="mt-2 font-display text-lg font-bold">{tier.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{tier.tagline}</p>
      <p className="mt-4">
        <span className="font-display text-3xl font-bold">{formatGbp(amount)}</span>{" "}
        <span className="text-sm text-muted-foreground">
          {free
            ? "forever"
            : oneOff
              ? "once, per listing"
              : interval === "monthly"
                ? "per month"
                : "per year"}
        </span>
      </p>
      {!free ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          {oneOff ? (
            <Check className="mt-0.5 size-3.5 shrink-0" />
          ) : (
            <RefreshCw className="mt-0.5 size-3.5 shrink-0" />
          )}
          <span>
            {oneOff
              ? billingTerms.oneOff
              : `You will be charged ${formatGbp(amount)} every ${
                  interval === "monthly" ? "month" : "year"
                } automatically until you cancel. Cancel any time — no notice period, no commission.`}
          </span>
        </p>
      ) : null}
      {!oneOff && interval === "yearly" && saving > 0 ? (
        <p className="mt-1 text-xs font-semibold text-[color:var(--yield-foreground)]">
          Save {formatGbp(saving)} a year
        </p>
      ) : null}

      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
        {tier.features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-[color:var(--yield)]" />
            {f}
          </li>
        ))}
        {tier.excluded?.map((f) => (
          <li key={f} className="flex gap-2 text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            {f}
          </li>
        ))}
      </ul>

      {free || !priceId ? (
        <Button asChild className="mt-6" variant={tier.highlight ? "default" : "outline"}>
          <Link to="/auth">Create a free account</Link>
        </Button>
      ) : oneOff ? (
        <Button asChild className="mt-6" variant={tier.highlight ? "default" : "outline"}>
          <Link to="/list-your-property">Pay {formatGbp(amount)} per listing</Link>
        </Button>
      ) : (
        <Button
          className="mt-6"
          variant={tier.highlight ? "default" : "outline"}
          onClick={() => onCheckout(priceId)}
        >
          Subscribe — {formatGbp(amount)}/{interval === "monthly" ? "month" : "year"}
        </Button>
      )}
    </div>
  );
}

