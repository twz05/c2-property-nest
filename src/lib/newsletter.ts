import { supabase } from "@/integrations/supabase/client";

export const newsletterSegments = [
  { value: "investor", label: "Investor / landlord" },
  { value: "operator", label: "Children's home operator" },
  { value: "advertiser", label: "Agent / advertiser" },
  { value: "professional", label: "Professional adviser" },
] as const;

export type NewsletterSegment = (typeof newsletterSegments)[number]["value"];

export const segmentLabel = (value: string) =>
  newsletterSegments.find((s) => s.value === value)?.label ?? value;

/** Subscribe an email address. Duplicate signups are treated as success. */
export async function subscribeToNewsletter(input: {
  email: string;
  segment: NewsletterSegment;
  source?: string;
  userId?: string | null;
}) {
  const { error } = await supabase.from("newsletter_subscribers").insert({
    email: input.email.trim().toLowerCase(),
    segment: input.segment,
    source: input.source ?? "site",
    user_id: input.userId ?? null,
  });
  // 23505 = already subscribed
  if (error && error.code !== "23505") throw error;
  return true;
}
