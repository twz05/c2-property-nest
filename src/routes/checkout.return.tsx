import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

const title = `Payment complete | ${site.brand.name}`;
const description = "Your payment has been received.";

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string | undefined } => ({
    session_id: typeof search["session_id"] === "string" ? search["session_id"] : undefined,
  }),
  head: () => ({
    meta: [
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
  const { session_id: sessionId } = Route.useSearch();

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
