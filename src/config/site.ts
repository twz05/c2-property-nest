/**
 * Central brand + commercial configuration.
 * Rename the business, change prices or update stats here — never in components.
 */
export const site = {
  brand: {
    name: "C2 Property Connect",
    subtitle: "Specialist C2 Children's Home Properties",
    tagline: "The UK's Specialist Marketplace for Children's Home Properties",
    proposition:
      "Find C2-approved and C2-suitable properties for sale or lease. Connecting landlords, investors and children's-home operators.",
  },
  contact: {
    email: "contact@c2propertyconnect.co.uk",
    phone: "",
    address: "United Kingdom",
  },
  social: {
    linkedin: "",
    x: "",
  },
  /**
   * Marketplace statistics shown on the homepage.
   * DEVELOPER NOTE: these are placeholder demo values. Replace them with real,
   * verifiable figures before publishing — unverified figures must not be
   * presented as factual claims. Set a value to "" to show the placeholder text.
   */
  stats: [
    { label: "Active properties", value: "200+" },
    { label: "Registered operators", value: "150+" },
    { label: "Introductions completed", value: "£10m+" },
    { label: "UK regions covered", value: "Across the UK" },
  ] as { label: string; value: string }[],

  statsPlaceholder: "Nothing added yet",
  packages: [
    {
      id: "standard",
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
      name: "Homepage Featured",
      price: "£499",
      period: "campaign period",
      features: [
        "Everything in Featured Listing",
        "Homepage campaign placement",
        "Included in the property alert email",
      ],
    },
  ],
  memberships: [
    {
      id: "free",
      name: "Free",
      price: "£0",
      period: "forever",
      features: ["Browse published listings", "Save favourites", "Limited enquiries"],
    },
    {
      id: "professional",
      name: "Professional",
      price: "£99",
      period: "per month",
      highlight: true,
      features: [
        "Instant property alerts",
        "Post full acquisition requirements",
        "Early-access flag on new listings",
        "Enhanced document access",
      ],
    },
  ],
  vatNote: "All prices exclude VAT where applicable.",
  disclaimer:
    "Listings are advertiser-provided. Publication does not confirm C2 suitability, planning permission or regulatory approval. Carry out your own planning, title, lease, safeguarding, registration, fire, building-control, finance, tax and professional checks.",
} as const;
