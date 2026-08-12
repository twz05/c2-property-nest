/**
 * Central payment catalogue. Price IDs must match the products created with
 * the payments provider — never hardcode them in components.
 */

/** Formats a GBP amount, hiding pence when the price is whole pounds. */
export function formatGbp(amount: number) {
  return `£${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

/** Plain-English billing terms shown everywhere a price appears. */
export const billingTerms = {
  oneOff: "One-off payment. Nothing recurring, no card stored for future charges.",
  recurring:
    "Recurring subscription. You are charged automatically each billing period until you cancel. Cancel any time from your dashboard.",
} as const;

export const listingPackages = [
  {
    id: "single",
    priceId: "listing_single_onetime",
    name: "Single Listing",
    price: "£20",
    period: "one-off payment",
    billing: "one-off" as const,
    summary: "Pay once for this one listing. No subscription, no repeat charges.",
    features: [
      "One property listing, published after review",
      "Unlimited photos, description and full property facts",
      "Enquiries sent straight to your inbox",
      "Stays live until you mark it sold, let or withdrawn",
    ],
  },
  {
    id: "unlimited",
    priceId: "seller_unlimited_monthly",
    name: "Unlimited Listings",
    price: "£89.99",
    period: "per month",
    billing: "recurring" as const,
    highlight: true,
    summary: "£89.99 charged every month until you cancel. List as much as you like.",
    features: [
      "Unlimited active listings",
      "Priority placement and featured badge",
      "Listing analytics: views, saves and enquiries",
      "Full investor and Pro Insights access included",
    ],
  },
] as const;

export type ListingPackage = (typeof listingPackages)[number];


export const membershipPlans = [
  {
    id: "starter",
    priceId: "membership_starter_monthly",
    name: "Starter",
    price: "£49",
    period: "per month",
    features: [
      "Search all live listings",
      "Requirement alerts by region",
      "Enquire through the exchange",
      "Monthly new-stock digest",
    ],
  },
  {
    id: "professional",
    priceId: "membership_professional_monthly",
    name: "Professional",
    price: "£149",
    period: "per month",
    highlight: true,
    features: [
      "Everything in Starter",
      "Full database including off-market stock",
      "48-hour early access to new listings",
      "Direct landlord contact details",
      "Planning status history by local authority",
      "Priority matching against your requirement",
    ],
  },
] as const;

export type MembershipPlan = (typeof membershipPlans)[number];

/** Maps a paid price ID onto the membership tier stored on the profile. */
export const membershipPlanByPriceId: Record<string, "starter" | "professional"> = {
  membership_starter_monthly: "starter",
  membership_professional_monthly: "professional",
};

export const listingPackageByPriceId: Record<string, string> = Object.fromEntries(
  listingPackages.map((p) => [p.priceId, p.id]),
);

/* ------------------------------------------------------------------ *
 * Membership structure (navy/gold relaunch).
 * Price IDs match the products created with the payment provider.
 * ------------------------------------------------------------------ */

export type PlanTier = {
  id: string;
  name: string;
  audience: "investor" | "seller" | "professional";
  tagline: string;
  /** "one-off" = single payment; anything else is a recurring subscription. */
  billing?: "one-off" | "recurring";
  monthly: number;
  yearly: number;
  monthlyPriceId: string | null;
  yearlyPriceId: string | null;
  highlight?: boolean;
  badge?: string;
  features: string[];
  excluded?: string[];
};

export const investorTiers: PlanTier[] = [
  {
    id: "free",
    name: "Free",
    audience: "investor",
    tagline: "Browse the marketplace and see what is available.",
    monthly: 0,
    yearly: 0,
    monthlyPriceId: null,
    yearlyPriceId: null,
    features: [
      "Browse all live listings",
      "Property images and general location",
      "Asking price or rent",
      "Bedrooms and service-user places",
      "Basic property type",
    ],
    excluded: [
      "Full address",
      "Full financial detail",
      "Sourcer, agent or landlord contact",
      "Brochures and documents",
      "Direct enquiries",
    ],
  },
  {
    id: "connect",
    name: "Connect",
    audience: "investor",
    tagline: "Everything you need to research and enquire.",
    monthly: 29,
    yearly: 250,
    monthlyPriceId: "member_connect_monthly",
    yearlyPriceId: "member_connect_yearly",
    features: [
      "Everything in Free",
      "Full listing details and descriptions",
      "Contact the listing owner, sourcer or agent directly",
      "Detailed planning information",
      "Provider or operator information where supplied",
      "Full brochures and downloads",
      "Saved properties and saved searches",
      "Email property alerts",
    ],
  },
  {
    id: "pro_insights",
    name: "Pro Insights",
    audience: "investor",
    tagline: "The full investor toolkit, including AI deal analysis.",
    monthly: 49,
    yearly: 450,
    monthlyPriceId: "member_pro_insights_monthly",
    yearlyPriceId: "member_pro_insights_yearly",
    highlight: true,
    badge: "Premium investor membership",
    features: [
      "Everything in Connect",
      "Early access to new listings",
      "AI Deal Calculator and advanced deal analysis",
      "Stress testing and scenario comparison",
      "Deal comparison tools",
      "Investment projections",
      "Priority property alerts",
      "Advanced saved-search filters",
    ],
  },
];

export const sellerTiers: PlanTier[] = [
  {
    id: "listing_single",
    name: "Single Listing",
    audience: "seller",
    billing: "one-off",
    tagline: "Pay once for one listing. No subscription.",
    monthly: 20,
    yearly: 20,
    monthlyPriceId: "listing_single_onetime",
    yearlyPriceId: "listing_single_onetime",
    features: [
      "One property listing, published after review",
      "Unlimited photos and documents",
      "Enquiries from registered members",
      "Edit, pause or mark sold at any time",
    ],
    excluded: ["Additional listings (£20 each)", "Priority placement", "Investor membership access"],
  },
  {
    id: "seller_unlimited",
    name: "Unlimited Listings",
    audience: "seller",
    billing: "recurring",
    tagline: "List as much as you like, billed monthly until you cancel.",
    monthly: 89.99,
    yearly: 899.9,
    monthlyPriceId: "seller_unlimited_monthly",
    yearlyPriceId: "seller_unlimited_yearly",
    highlight: true,
    badge: "Includes full investor access",
    features: [
      "Unlimited active listings",
      "Full investor and Pro Insights access",
      "Priority listing visibility and featured badge",
      "Advanced listing analytics",
      "Early access to buyer and investor requirements",
      "Enhanced dashboard and priority support",
    ],
  },
];


export const professionalTiers: PlanTier[] = [
  {
    id: "professional",
    name: "Professional",
    audience: "professional",
    tagline: "Advertise your services to the specialist care-property market.",
    monthly: 49,
    yearly: 399,
    monthlyPriceId: "professional_services_monthly",
    yearlyPriceId: "professional_services_yearly",
    features: [
      "Directory profile with logo and images",
      "Category, coverage areas and services",
      "Website, phone, email and social links",
      "Appear on relevant property pages",
      "Appear in search results and featured sections",
      "Enquiry button direct to your inbox",
    ],
  },
];

export const allPlanTiers: PlanTier[] = [
  ...investorTiers,
  ...sellerTiers,
  ...professionalTiers,
];

export const planTierByPriceId: Record<string, PlanTier> = Object.fromEntries(
  allPlanTiers.flatMap((t) =>
    [t.monthlyPriceId, t.yearlyPriceId]
      .filter((id): id is string => Boolean(id))
      .map((id) => [id, t]),
  ),
);

/** Annual saving expressed as whole months. */
export function annualSaving(tier: PlanTier) {
  if (!tier.monthly || !tier.yearly) return 0;
  return tier.monthly * 12 - tier.yearly;
}

/** Founding launch offer — first N approved listings are free. */
export const foundingOffer = {
  limit: 100,
  label: "Founding Launch Offer: First 100 Approved Listings Free",
} as const;
