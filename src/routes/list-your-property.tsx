import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PropertyForm } from "@/components/site/property-form";
import { PaymentTestModeBanner } from "@/components/site/payment-test-mode-banner";
import { Button } from "@/components/ui/button";
import { billingTerms, foundingOffer, listingPackages } from "@/config/payments";
import { site } from "@/config/site";
import { useMembership } from "@/hooks/use-membership";
import { useStripeCheckout } from "@/hooks/use-stripe-checkout";
import { draftQuery, submitDraftForReview } from "@/lib/drafts";
import { foundingStatusQuery } from "@/lib/founding";
import { supabase } from "@/integrations/supabase/client";


const title = `List your C2 property | ${site.brand.name}`;
const description =
  "Advertise your house, former care home or development to UK children's home operators and C2 investors. Add unlimited photos to your listing.";

export const Route = createFileRoute("/list-your-property")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { draft?: string | undefined } => ({
    draft: typeof search["draft"] === "string" ? search["draft"] : undefined,
  }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ListPropertyPage,
});

function ListPropertyPage() {
  const { draft: draftParam } = Route.useSearch();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const { openCheckout, isOpen, checkoutElement } = useStripeCheckout();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const membership = useMembership();

  const session = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });

  const founding = useQuery(foundingStatusQuery());
  const resumed = useQuery(draftQuery(draftParam));

  // Either a draft just created here, or one resumed from the dashboard /
  // after an upgrade, so an interrupted submission never loses its data.
  const propertyId = createdId ?? (resumed.data?.status === "draft" ? resumed.data.id : null);
  /** Unlimited plans (and admins) can publish a saved draft with no extra payment. */
  const canSubmitWithoutPayment = membership.listingLimit === null;

  const submitDraft = useMutation({
    mutationFn: submitDraftForReview,
    onSuccess: () => {
      toast.success("Listing submitted for review.");
      void queryClient.invalidateQueries({ queryKey: ["founding-slots"] });
      navigate({ to: "/dashboard" });
    },
    onError: (e: Error) =>
      toast.error(e.message || "This listing needs payment before it can be submitted."),
  });
  const claimFree = submitDraft;

  if (session.isLoading) {

    return <p className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">Loading...</p>;
  }

  if (!session.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-display text-3xl font-bold">Advertise your property</h1>
        <p className="mt-3 text-muted-foreground">
          You need a free {site.brand.name} account to submit a listing and upload photos.
        </p>
        <Button asChild className="mt-6 min-h-11">
          <Link to="/auth" search={{ next: "/list-your-property" }}>
            Sign in or create an account
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <PaymentTestModeBanner />
      <div className="mx-auto max-w-3xl px-4 py-14">
        <p className="eyebrow text-primary">Property advertising</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Advertise your property</h1>
        <p className="mt-3 text-muted-foreground">
          {founding.data?.open
            ? `We are still in our founding launch, so the first ${foundingOffer.limit} listings on the whole site are free. No card needed. After that it is £20 once per listing, or £89.99 a month for unlimited listings.`
            : "Tell us about the property and add your photos, then choose how you want to pay: £20 once for this single listing, or £89.99 a month for unlimited listings. Once paid, your listing goes straight into our review queue."}
        </p>

        <p className="mt-3 rounded-lg border border-dashed border-border bg-secondary/50 px-4 py-3 text-sm font-semibold">
          {founding.data
            ? founding.data.open
              ? `${foundingOffer.label}: ${founding.data.remaining} of ${foundingOffer.limit} free listings left`
              : `All ${foundingOffer.limit} free founding listings have been claimed. Listings are now paid.`
            : "Checking founding offer availability..."}
        </p>

        {propertyId ? (
          <section className="mt-10">
            {draftParam ? (
              <p className="mb-6 rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm">
                Picking up where you left off:{" "}
                <span className="font-semibold">{resumed.data?.title}</span>: everything you
                entered is still saved.
              </p>
            ) : null}

            {canSubmitWithoutPayment ? (
              <div className="rounded-xl border border-primary bg-card p-5 shadow-lg">
                <span className="inline-flex w-fit rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                  {membership.isAdmin ? "Admin" : `${membership.label} plan`}, included
                </span>
                <h2 className="mt-3 font-display text-xl font-semibold">
                  Submit this listing now
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your plan includes unlimited listings, so there is nothing more to pay. Submitting
                  sends this property straight into our review queue.
                </p>
                <Button
                  className="mt-4"
                  disabled={submitDraft.isPending}
                  onClick={() => submitDraft.mutate(propertyId)}
                >
                  {submitDraft.isPending ? "Submitting..." : "Submit for review"}
                </Button>
              </div>
            ) : founding.data?.open ? (
              <div className="rounded-xl border border-primary bg-card p-5 shadow-lg">
                <span className="inline-flex w-fit rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Founding offer: free
                </span>
                <h2 className="mt-3 font-display text-xl font-semibold">
                  Publish this listing free
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {founding.data.remaining} of the first {foundingOffer.limit} listings on{" "}
                  {site.brand.name} are still free. No payment and no card required. Your listing
                  goes straight into our review queue.
                </p>
                <Button
                  className="mt-4"
                  disabled={claimFree.isPending}
                  onClick={() => claimFree.mutate(propertyId)}
                >
                  {claimFree.isPending ? "Submitting..." : "Submit for review, free"}
                </Button>
              </div>
            ) : null}

            <h2 className="mt-10 font-display text-xl font-semibold">
              {canSubmitWithoutPayment
                ? "Other listing options"
                : founding.data?.open
                  ? "Or pay to list"
                  : "Choose how you want to pay"}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Your property is saved as a draft. Payment sends it for review. {site.vatNote}

            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {listingPackages.map((p) => {
                const recurring = p.billing === "recurring";
                return (
                  <div
                    key={p.id}
                    className={`flex flex-col rounded-xl border p-5 ${
                      "highlight" in p && p.highlight
                        ? "border-primary bg-card shadow-lg"
                        : "border-border bg-card"
                    }`}
                  >
                    <span
                      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                        recurring
                          ? "bg-primary/10 text-primary"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {recurring ? "Subscription" : "One off payment"}
                    </span>
                    <h3 className="mt-3 text-sm font-semibold">{p.name}</h3>
                    <p className="mt-2">
                      <span className="font-display text-2xl font-bold">{p.price}</span>{" "}
                      <span className="text-xs text-muted-foreground">{p.period}</span>
                    </p>
                    <p className="mt-2 text-xs font-medium text-muted-foreground">{p.summary}</p>
                    <ul className="mt-4 flex-1 space-y-2 text-xs">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-1.5">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="mt-5"
                      variant={"highlight" in p && p.highlight ? "default" : "outline"}
                      onClick={() =>
                        openCheckout({
                          priceId: p.priceId,
                          propertyId,
                          // Carry the draft through checkout so the return page can
                          // submit it immediately, even if the webhook is delayed.
                          returnUrl: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}&draft=${propertyId}`,
                        })
                      }
                    >
                      {recurring ? `Subscribe: ${p.price}/month` : `Pay ${p.price} once`}
                    </Button>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                      {recurring ? billingTerms.recurring : billingTerms.oneOff}
                    </p>
                  </div>
                );
              })}
            </div>

            {checkoutElement}

            {!isOpen ? (
              <p className="mt-6 text-xs text-muted-foreground">
                Prefer to pay later? Your draft is saved in your{" "}
                <Link to="/dashboard" className="underline">
                  dashboard
                </Link>
                .
              </p>
            ) : null}
          </section>
        ) : draftParam ? (
          <div className="mt-10 panel p-5">
            <h2 className="font-display text-xl font-semibold">
              {resumed.isLoading
                ? "Loading your draft..."
                : resumed.data
                  ? "This listing has already been submitted"
                  : "Draft not found"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {resumed.data
                ? "It is with our review team now. You can track it from your dashboard."
                : "We couldn't find that draft on your account."}
            </p>
            <Button asChild className="mt-4">
              <Link to="/dashboard">Go to dashboard</Link>
            </Button>
          </div>
        ) : (
          <PropertyForm
            userId={session.data.id}
            createStatus="draft"
            submitLabel="Save draft and choose a package"
            onSaved={(id) => setCreatedId(id)}
          />
        )}

      </div>
    </>
  );
}
