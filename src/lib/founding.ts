import { queryOptions } from "@tanstack/react-query";
import { foundingOffer } from "@/config/payments";
import { supabase } from "@/integrations/supabase/client";

export type FoundingStatus = {
  limit: number;
  used: number;
  remaining: number;
  /** True while free founding slots are still available site-wide. */
  open: boolean;
};

/**
 * Site-wide founding launch offer: the first {limit} listings submitted across
 * the whole marketplace are free. After that every listing must be paid for
 * (one-off) or covered by the unlimited-listings subscription.
 */
export const foundingStatusQuery = () =>
  queryOptions({
    queryKey: ["founding-slots"],
    staleTime: 30_000,
    queryFn: async (): Promise<FoundingStatus> => {
      const { data, error } = await supabase.rpc("founding_slots_used");
      if (error) throw error;
      const used = Number(data ?? 0);
      const remaining = Math.max(0, foundingOffer.limit - used);
      return { limit: foundingOffer.limit, used, remaining, open: remaining > 0 };
    },
  });
