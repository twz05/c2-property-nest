import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PaymentTestModeBanner } from "@/components/site/payment-test-mode-banner";
import { Button } from "@/components/ui/button";
import { membershipPlans } from "@/config/payments";
import { site } from "@/config/site";
import { useStripeCheckout } from "@/hooks/use-stripe-checkout";
import { supabase } from "@/integrations/supabase/client";

const title = `Operator membership — find your next children's home | ${site.brand.name}`;
const description =
  "Children's home operators and care providers: search the full UK C2 property database, get early access to new stock, set requirement alerts and contact landlords directly.";

export const Route = createFileRoute("/operators")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: OperatorsPage,
});

function OperatorsPage() {
  const { openCheckout, checkoutElement } = useStripeCheckout();

  const session = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });

  return (
    <>
      <PaymentTestModeBanner />
      <div className="mx-auto max-w-6xl px-4 py-14">
        <p className="eyebrow text-primary">For operators & care providers</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">
          Stop chasing agents who don't understand C2
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Every property on the exchange is presented the way you need to assess it: planning status,
          realistic child capacity, staff sleep-in provision, garden, parking and the local authority
          you'd be registering in.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
          {membershipPlans.map((t) => (
            <div
              key={t.id}
              className={`flex flex-col rounded-xl border p-6 ${
                "highlight" in t && t.highlight
                  ? "border-primary bg-card shadow-lg"
                  : "border-border bg-card"
              }`}
            >
              <h2 className="text-lg font-semibold">{t.name}</h2>
              <p className="mt-3">
                <span className="font-display text-3xl font-bold">{t.price}</span>
                <span className="text-sm text-muted-foreground">/month</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              {session.data ? (
                <Button
                  className="mt-6"
                  variant={"highlight" in t && t.highlight ? "default" : "outline"}
                  onClick={() => openCheckout({ priceId: t.priceId })}
                >
                  Subscribe to {t.name}
                </Button>
              ) : (
                <Button
                  asChild
                  className="mt-6"
                  variant={"highlight" in t && t.highlight ? "default" : "outline"}
                >
                  <Link to="/auth" search={{ next: "/operators" }}>
                    Sign in to subscribe
                  </Link>
                </Button>
              )}
            </div>
          ))}
        </div>

        {checkoutElement}

        <p className="mt-4 text-xs text-muted-foreground">{site.vatNote}</p>

        <div className="mt-14 rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-semibold">Register a requirement</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Tell us the region, capacity and rent ceiling you're working to. We'll match it against
            new listings and off-market stock before it goes public — and approach landlords in your
            target area on your behalf.
          </p>
          <Button asChild className="mt-5">
            <a href={`mailto:${site.contact.email}`}>Talk to the team</a>
          </Button>
        </div>
      </div>
    </>
  );
}
