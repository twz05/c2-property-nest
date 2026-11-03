import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { draftQuery, submitDraftForReview } from "@/lib/drafts";

const title = `Payment complete | ${site.brand.name}`;
const description = "View your C2 Property Connect membership or property advertising payment confirmation.";

export const Route = createFileRoute("/checkout/return")({
  staticData: { sitemap: false },
  validateSearch: (
    search: Record<string, unknown>,
  ): { session_id?: string | undefined; draft?: string | undefined } => ({
    session_id: typeof search["session_id"] === "string" ? search["session_id"] : undefined,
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
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id: sessionId, draft } = Route.useSearch();
  const resumed = useQuery(draftQuery(sessionId ? draft : undefined));
  const attempted = useRef(false);

  const submit = useMutation({ mutationFn: submitDraftForReview });

  // The payment webhook normally promotes the draft, but it can lag a second or
  // two. Submitting here as well means the listing is never left as a draft.
  useEffect(() => {
    if (!draft || attempted.current) return;
    if (resumed.data?.status !== "draft") return;
    attempted.current = true;
    submit.mutate(draft);
  }, [draft, resumed.data?.status, submit]);

  const listingSubmitted =
    Boolean(draft) && (submit.isSuccess || (resumed.data ? resumed.data.status !== "draft" : false));

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      {sessionId ? (
        <>
          <CheckCircle2 className="mx-auto size-10 text-primary" />
          <h1 className="mt-4 font-display text-2xl font-bold">Payment received</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Thank you. Listing payments send your property straight into the review queue, and
            memberships activate on your account within a few seconds.
          </p>
          {draft ? (
            <p className="mt-4 rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm">
              {listingSubmitted
                ? "Your saved listing has been submitted for review — nothing you entered was lost."
                : submit.isError
                  ? "Your payment is recorded. Your draft is safe in your dashboard — open it there to finish submitting."
                  : "Sending your saved listing for review…"}
            </p>
          ) : null}
        </>
      ) : (
        <>
          <h1 className="font-display text-2xl font-bold">No payment details found</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            We couldn't find a checkout session for this page.
          </p>
        </>
      )}
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild>
          <Link to="/dashboard">Go to dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/properties">Browse properties</Link>
        </Button>
      </div>
    </div>
  );
}
