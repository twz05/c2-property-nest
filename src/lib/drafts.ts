import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { notifyListingSubmitted } from "@/lib/notifications.functions";

export type DraftSummary = {
  id: string;
  title: string;
  status: string;
  town: string;
  outward_postcode: string;
};

/**
 * A single saved draft belonging to the signed-in user. Used to resume the
 * listing wizard (and the payment step) after an upgrade, so nothing typed
 * into the form is ever lost.
 */
export const draftQuery = (id: string | undefined) =>
  queryOptions({
    queryKey: ["my-draft", id],
    enabled: Boolean(id),
    queryFn: async (): Promise<DraftSummary | null> => {
      const { data, error } = await supabase
        .from("properties")
        .select("id, title, status, town, outward_postcode")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });

/**
 * Send a saved draft into the admin review queue. The database allowance
 * trigger decides whether this is allowed (paid listing, unlimited plan,
 * admin, or a remaining founding slot) and raises a readable error if not.
 */
export async function submitDraftForReview(id: string): Promise<void> {
  const { error } = await supabase.from("properties").update({ status: "pending" }).eq("id", id);
  if (error) throw error;
  // Tell the C2 inbox this listing now needs reviewing (never blocks the submission).
  try {
    await notifyListingSubmitted({ data: { propertyId: id } });
  } catch (notifyError) {
    console.error("Listing notification failed", notifyError);
  }
}
