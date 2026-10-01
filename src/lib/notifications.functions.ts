import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Notifies the C2 inbox that a listing was submitted for verification.
 * The caller only supplies a property id — everything emailed is read
 * server-side, and the recipient is fixed inside the template.
 */
export const notifyListingSubmitted = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { propertyId: string }) => {
    if (!data?.propertyId) throw new Error("propertyId is required");
    return data;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: property } = await supabase
      .from("properties")
      .select(
        "id, slug, title, town, county, region, transaction, status, price, rent_pcm, updated_at",
      )
      .eq("id", data.propertyId)
      .maybeSingle();
    // Only listings actually awaiting review trigger the email — drafts are silent.
    if (!property || property.status !== "pending") return { sent: false };

    const { data: profile } = await supabase
      .from("profiles")
      .select("first_name, last_name, full_name")
      .eq("id", userId)
      .maybeSingle();
    const owner = {
      first_name: profile?.first_name ?? profile?.full_name ?? null,
      last_name: profile?.last_name ?? null,
      email: (context.claims as { email?: string } | undefined)?.email ?? null,
    };

    const { notifyAdminNewListing } = await import("@/lib/notifications.server");
    try {
      await notifyAdminNewListing(property as any, owner);
      return { sent: true };
    } catch (error) {
      console.error("Failed to send new-listing notification", error);
      return { sent: false };
    }
  });

/** Notifies the C2 inbox that a member posted a wanted request. */
export const notifyRequestPosted = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { requestId: string }) => {
    if (!data?.requestId) throw new Error("requestId is required");
    return data;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: request } = await supabase
      .from("property_requests")
      .select(
        "id, headline, transaction, region, areas, property_type, bedrooms_min, capacity_min, budget_max, details",
      )
      .eq("id", data.requestId)
      .maybeSingle();
    if (!request) return { sent: false };

    const { data: profile } = await supabase
      .from("profiles")
      .select("first_name, last_name, full_name")
      .eq("id", userId)
      .maybeSingle();

    const { notifyAdminNewRequest } = await import("@/lib/notifications.server");
    try {
      await notifyAdminNewRequest(request as never, {
        first_name: profile?.first_name ?? profile?.full_name ?? null,
        last_name: profile?.last_name ?? null,
        email: (context.claims as { email?: string } | undefined)?.email ?? null,
      });
      return { sent: true };
    } catch (error) {
      console.error("Failed to send new-request notification", error);
      return { sent: false };
    }
  });
