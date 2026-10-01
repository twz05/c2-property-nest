import { sendTemplateEmail } from "@/lib/email-templates/send-email";

const SITE_URL = "https://www.c2propertyconnect.co.uk";

const money = (value: number | null | undefined, suffix = "") =>
  typeof value === "number" && value > 0
    ? `£${value.toLocaleString("en-GB")}${suffix}`
    : null;

type PropertyRecord = {
  id: string;
  slug: string | null;
  title: string | null;
  town: string | null;
  county: string | null;
  region: string | null;
  transaction: string | null;
  status: string | null;
  price: number | null;
  rent_pcm: number | null;
  owner_id?: string | null;
  updated_at?: string | null;
};

type OwnerRecord = {
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
} | null;

/** Emails the C2 inbox when a new listing is submitted for verification. */
export async function notifyAdminNewListing(
  property: PropertyRecord,
  owner: OwnerRecord,
) {
  const location =
    [property.town, property.county ?? property.region].filter(Boolean).join(", ") ||
    "Location not provided";
  const price =
    property.transaction === "lease"
      ? money(property.rent_pcm, " pcm")
      : money(property.price);

  return sendTemplateEmail("admin-new-listing", "contact@c2propertyconnect.co.uk", {
    idempotencyKey: `admin-new-listing-${property.id}-${property.updated_at ?? "initial"}`,
    templateData: {
      title: property.title ?? "Untitled property",
      location,
      transaction: property.transaction ?? "sale",
      price: price ?? "Not provided",
      status: property.status ?? "pending",
      ownerName:
        [owner?.first_name, owner?.last_name].filter(Boolean).join(" ") || "Unknown",
      ownerEmail: owner?.email ?? "Unknown",
      url: `${SITE_URL}/properties/${property.slug ?? property.id}`,
    },
  });
}

/**
 * Emails the C2 inbox whenever a listing enters the review queue, whichever
 * path put it there: created straight as pending, a draft submitted for
 * review, a one-off listing payment, or an unlimited subscription upgrade.
 */
export async function notifyAdminListingNeedsReviewById(propertyId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: property } = await supabaseAdmin
    .from("properties")
    .select(
      "id, slug, title, town, county, region, transaction, status, price, rent_pcm, owner_id, updated_at",
    )
    .eq("id", propertyId)
    .maybeSingle();
  if (!property || property.status !== "pending") return { sent: false as const };

  let owner: OwnerRecord = null;
  if (property.owner_id) {
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("first_name, last_name, full_name")
      .eq("id", property.owner_id)
      .maybeSingle();
    const { data: user } = await supabaseAdmin.auth.admin.getUserById(property.owner_id);
    owner = {
      first_name: profile?.first_name ?? profile?.full_name ?? null,
      last_name: profile?.last_name ?? null,
      email: user?.user?.email ?? null,
    };
  }

  return notifyAdminNewListing(property, owner);
}

/** Emails the C2 inbox when someone starts a paid subscription. */
export async function notifyAdminNewSubscription(input: {
  subscriptionId: string;
  planName: string;
  amount: string;
  interval: string;
  status: string;
  customerName: string;
  customerEmail: string;
}) {
  return sendTemplateEmail(
    "admin-new-subscription",
    "contact@c2propertyconnect.co.uk",
    {
      idempotencyKey: `admin-new-subscription-${input.subscriptionId}`,
      templateData: {
        planName: input.planName,
        amount: input.amount,
        interval: input.interval,
        status: input.status,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        url: `${SITE_URL}/dashboard/admin`,
      },
    },
  );
}

type RequestRecord = {
  id: string;
  headline: string | null;
  transaction: string | null;
  region: string | null;
  areas: string | null;
  property_type: string | null;
  bedrooms_min: number | null;
  capacity_min: number | null;
  budget_max: number | null;
  details: string | null;
};

/** Emails the C2 inbox when a member posts a wanted request. */
export async function notifyAdminNewRequest(
  request: RequestRecord,
  member: OwnerRecord,
) {
  const size =
    [
      request.bedrooms_min ? `From ${request.bedrooms_min} bedrooms` : null,
      request.capacity_min ? `capacity ${request.capacity_min}+` : null,
    ]
      .filter(Boolean)
      .join(" · ") || "Not specified";

  return sendTemplateEmail("admin-new-request", "contact@c2propertyconnect.co.uk", {
    idempotencyKey: `admin-new-request-${request.id}`,
    templateData: {
      headline: request.headline ?? "Property request",
      transaction: request.transaction ?? "sale",
      location:
        [request.areas, request.region].filter(Boolean).join(" — ") || "Not provided",
      propertyType: request.property_type ?? "Any",
      requirements: size,
      budget:
        money(
          request.budget_max,
          request.transaction === "lease" ? " pcm" : "",
        ) ?? "Not provided",
      details: request.details ?? "",
      memberName:
        [member?.first_name, member?.last_name].filter(Boolean).join(" ") || "Unknown",
      memberEmail: member?.email ?? "Unknown",
      url: `${SITE_URL}/wanted`,
    },
  });
}
