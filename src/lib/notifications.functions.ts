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
        "id, slug, title, town, county, region, transaction, status, price, rent_pcm",
      )
      .eq("id", data.propertyId)
      .maybeSingle();
    if (!property) return { sent: false };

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
