import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

let _supabase: ReturnType<typeof createClient<Database>> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient<Database>(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_SERVICE_ROLE_KEY"]!,
    );
  }
  return _supabase;
}

const membershipByPriceId: Record<
  string,
  Database["public"]["Enums"]["membership_plan"]
> = {
  membership_starter_monthly: "starter",
  membership_professional_monthly: "professional",
  member_connect_monthly: "connect",
  member_connect_yearly: "connect",
  member_pro_insights_monthly: "pro_insights",
  member_pro_insights_yearly: "pro_insights",
  seller_professional_monthly: "seller_professional",
  seller_professional_yearly: "seller_professional",
  seller_unlimited_monthly: "seller_unlimited",
  seller_unlimited_yearly: "seller_unlimited",
  professional_services_monthly: "professional_directory",
  professional_services_yearly: "professional_directory",
};

const listingPackageByPriceId: Record<string, string> = {
  listing_single_onetime: "single",
  listing_standard_onetime: "standard",
  listing_featured_onetime: "featured",
  listing_homepage_onetime: "homepage",
};

function priceKey(price: any): string {
  return price?.lookup_key ?? price?.metadata?.lovable_external_id ?? price?.id ?? "";
}

async function handleListingPayment(session: any, env: StripeEnv) {
  const propertyId = session.metadata?.propertyId;
  const userId = session.metadata?.userId;
  const priceId = session.metadata?.priceId ?? "";
  const pkg = listingPackageByPriceId[priceId];
  if (!propertyId || !pkg) return;

  const supabase = getSupabase();

  await supabase.from("listing_payments").upsert(
    {
      property_id: propertyId,
      user_id: userId ?? null,
      package: pkg,
      price_id: priceId,
      amount: session.amount_total ?? 0,
      currency: session.currency ?? "gbp",
      status: "paid",
      stripe_session_id: session.id,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_session_id" },
  );

  // Paid listings move into the admin review queue; upgrades get the badge.
  await supabase
    .from("properties")
    .update({
      status: "pending",
      ...(pkg === "featured" || pkg === "homepage" ? { featured: true } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", propertyId);

  await notifyListingNeedsReview(propertyId);
}

/** Emails the C2 inbox that this listing needs reviewing (never fails the webhook). */
async function notifyListingNeedsReview(propertyId: string) {
  try {
    const { notifyAdminListingNeedsReviewById } = await import("@/lib/notifications.server");
    await notifyAdminListingNeedsReviewById(propertyId);
  } catch (error) {
    console.error("Listing review notification failed", error);
  }
}

async function upsertSubscription(subscription: any, env: StripeEnv, isNew = false) {
  const userId = subscription.metadata?.userId;
  if (!userId) return;

  const item = subscription.items?.data?.[0];
  const priceId = priceKey(item?.price);
  const productId =
    typeof item?.price?.product === "string" ? item.price.product : item?.price?.product?.id;
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;
  const supabase = getSupabase();

  await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id:
        typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id,
      product_id: productId ?? null,
      price_id: priceId,
      status: subscription.status,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" },
  );

  const active = ["active", "trialing", "past_due"].includes(subscription.status);
  const plan = membershipByPriceId[priceId];

  if (isNew && active) {
    try {
      const { data: user } = await supabase.auth.admin.getUserById(userId);
      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, full_name")
        .eq("id", userId)
        .maybeSingle();
      const amount = item?.price?.unit_amount
        ? `£${(item.price.unit_amount / 100).toFixed(2)}`
        : "Not provided";
      const { notifyAdminNewSubscription } = await import("@/lib/notifications.server");
      await notifyAdminNewSubscription({
        subscriptionId: subscription.id,
        planName: plan ?? priceId,
        amount,
        interval: item?.price?.recurring?.interval ?? "month",
        status: subscription.status,
        customerName:
          [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
          profile?.full_name ||
          "Unknown",
        customerEmail: user?.user?.email ?? "Unknown",
      });
    } catch (e) {
      console.error("Subscription notification failed", e);
    }
  }
  if (plan) {
    await supabase
      .from("profiles")
      .update({
        membership: active ? plan : "free",
        membership_expires_at: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      })
      .eq("id", userId);
  }
}

async function handleSubscriptionDeleted(subscription: any, env: StripeEnv) {
  const supabase = getSupabase();
  await supabase
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", subscription.id)
    .eq("environment", env);

  const userId = subscription.metadata?.userId;
  if (userId) {
    await supabase.from("profiles").update({ membership: "free" }).eq("id", userId);
  }
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);

  switch (event.type) {
    case "customer.subscription.created":
      await upsertSubscription(event.data.object, env, true);
      break;
    case "customer.subscription.updated":
      await upsertSubscription(event.data.object, env);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionDeleted(event.data.object, env);
      break;
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.payment_status !== "unpaid" && session.mode === "payment") {
        await handleListingPayment(session, env);
      }
      // An unlimited-listings subscription bought from the listing wizard also
      // sends the draft it was started from into the review queue.
      if (session.mode === "subscription" && session.metadata?.propertyId) {
        const propertyId = session.metadata.propertyId as string;
        await getSupabase()
          .from("properties")
          .update({ status: "pending", updated_at: new Date().toISOString() })
          .eq("id", propertyId);
        await notifyListingNeedsReview(propertyId);
      }
      break;
    }

    case "checkout.session.async_payment_succeeded":
      await handleListingPayment(event.data.object, env);
      break;
    default:
      console.log("Unhandled payment event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Payments webhook: invalid env parameter", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Payments webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
