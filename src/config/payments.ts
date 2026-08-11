/**
 * Central payment catalogue. Price IDs must match the products created with
 * the payments provider — never hardcode them in components.
 */
export const listingPackages = [
  {
    id: "standard",
    priceId: "listing_standard_onetime",
    name: "Standard Listing",
    price: "£99",
    period: "3 months",
    features: [
      "Standard placement in search results",
      "Photos, description and full property facts",
      "Enquiry form direct to your inbox",
    ],
  },
  {
    id: "featured",
    priceId: "listing_featured_onetime",
    name: "Featured Listing",
    price: "£249",
    period: "6 months",
    highlight: true,
    features: [
      "Featured badge and priority placement",
      "Extended media allowance",
      "Listing performance insights",
    ],
  },
  {
    id: "homepage",
    priceId: "listing_homepage_onetime",
    name: "Homepage Featured",
    price: "£499",
    period: "campaign period",
    features: [
      "Everything in Featured Listing",
      "Homepage campaign placement",
      "Included in the property alert email",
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
