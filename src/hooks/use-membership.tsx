import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export type MembershipLevel =
  | "free"
  | "starter"
  | "connect"
  | "professional"
  | "pro_insights"
  | "seller_professional"
  | "seller_unlimited"
  | "professional_directory"
  | "complimentary";

export type MembershipAccess = {
  /** Plan stored on the profile. */
  level: MembershipLevel;
  isAdmin: boolean;
  loading: boolean;
  /** Full listing detail, documents and advertiser contact. */
  canViewFullDetails: boolean;
  /** Send an enquiry to the advertiser. */
  canEnquire: boolean;
  /** AI Deal Calculator and advanced analysis. */
  canUseDealTools: boolean;
  /** Create / submit a professional services directory profile. */
  canListServices: boolean;
  /** Maximum active listings; null means unlimited. */
  listingLimit: number | null;
  expiresAt: string | null;
  /** Human label for the current plan. */
  label: string;
};

const labels: Record<MembershipLevel, string> = {
  free: "Free",
  starter: "Starter",
  connect: "Connect",
  professional: "Professional",
  pro_insights: "Pro Insights",
  seller_professional: "Professional Listing",
  seller_unlimited: "Unlimited",
  professional_directory: "Professional directory",
  complimentary: "Complimentary",
};

/** Plans that unlock full listing detail and direct contact. */
const connectLevels: MembershipLevel[] = [
  "connect",
  "pro_insights",
  "starter",
  "professional",
  "seller_professional",
  "seller_unlimited",
  "complimentary",
];

/** Plans that unlock the deal tools. */
const proLevels: MembershipLevel[] = [
  "pro_insights",
  "professional",
  "seller_unlimited",
  "complimentary",
];

/** Plans that unlock a professional services directory profile. */
const directoryLevels: MembershipLevel[] = [
  "professional_directory",
  "professional",
  "pro_insights",
  "seller_unlimited",
  "complimentary",
];

/**
 * Listings are pay-per-listing (£20 one-off) or unlimited on the £89.99
 * monthly plan. The Free plan carries no listing allowance of its own — the
 * only free listings are the site-wide founding launch slots (see
 * `@/lib/founding`).
 */
const listingLimits: Partial<Record<MembershipLevel, number | null>> = {
  free: 0,
  starter: 0,
  connect: 0,
  pro_insights: 0,
  professional: 0,
  professional_directory: 0,
  seller_professional: 0,
  seller_unlimited: null,
  complimentary: null,
};



export function useMembership(): MembershipAccess {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ["membership", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const [profile, roles] = await Promise.all([
        supabase
          .from("profiles")
          .select("membership, membership_expires_at")
          .eq("id", user!.id)
          .maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user!.id).eq("role", "admin"),
      ]);
      if (profile.error) throw profile.error;
      return {
        level: (profile.data?.membership ?? "free") as MembershipLevel,
        expiresAt: profile.data?.membership_expires_at ?? null,
        isAdmin: (roles.data?.length ?? 0) > 0,
      };
    },
  });

  const isAdmin = query.data?.isAdmin ?? false;
  const loading = Boolean(user) && query.isLoading;
  const expiresAt = query.data?.expiresAt ?? null;
  const expired = Boolean(expiresAt && new Date(expiresAt).getTime() < Date.now());
  const level: MembershipLevel = expired ? "free" : (query.data?.level ?? "free");

  return {
    level,
    isAdmin,
    loading,
    canViewFullDetails: isAdmin || connectLevels.includes(level),
    canEnquire: isAdmin || connectLevels.includes(level),
    // Admins always keep the deal tools, including while access is still loading.
    canUseDealTools: isAdmin || loading || proLevels.includes(level),
    canListServices: isAdmin || directoryLevels.includes(level),
    listingLimit: isAdmin ? null : (listingLimits[level] ?? null),
    expiresAt,
    label: isAdmin ? "Admin" : (labels[level] ?? "Free"),
  };
}
