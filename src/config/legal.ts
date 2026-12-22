import { site } from "@/config/site";

/**
 * Central legal copy. Every disclaimer on the site must come from here so the
 * positioning stays consistent, never re-write these strings in a component.
 *
 * NOTE: this wording is a clear plain-English starting point and is marked for
 * independent legal review before relying on it commercially.
 */
export const legal = {
  connection:
    "We only connect people. We connect buyers and tenants with sellers, landlords and agents. We do not have care providers or professional service providers of our own. All advertisers and professionals are independent. You make your own checks and agree any transaction directly with them.",
  positioning:
    "C2 Property Connect is an advertising and connection platform only. We do not have care providers or professional service providers of our own. We do not act as estate agents, deal sourcers, brokers or financial advisers and do not participate in or receive commission from transactions completed between users. All information is supplied by independent advertisers and users must conduct their own due diligence.",
  short:
    "Advertising and connection platform only. We are not estate agents, sourcers, brokers or financial advisers and take no commission from transactions.",
  listing:
    "This listing is supplied by the advertiser. C2 Property Connect does not verify or guarantee price, planning status, use class, provider arrangements, rental income, lease terms or condition. Enquiries go directly to the advertiser and all checks are your responsibility.",
  enquiry:
    "Your enquiry is sent directly to the advertiser. C2 Property Connect does not negotiate, represent either party or take any fee from a resulting transaction.",
  checkout:
    "You are paying C2 Property Connect for advertising or platform membership only. No part of this payment relates to a property transaction and no commission is taken from any deal agreed between users.",
  calculator:
    "The C2 Property Connect AI Deal Calculator provides calculations, estimates and general informational analysis based on information and assumptions supplied by users and third party advertisers. It does not constitute financial, investment, mortgage, tax, legal, planning, valuation or other professional advice. C2 Property Connect does not verify or guarantee property information, provider arrangements, rental income, planning status, finance availability, costs, returns or future performance unless explicitly stated otherwise. Users must conduct their own due diligence and obtain appropriate independent professional advice before making any property or investment decision.",
  professional:
    "Professional listings are paid advertisements. C2 Property Connect does not vet, endorse, recommend or supervise any listed professional and is not responsible for the services they provide.",
  signup: `By creating an account you confirm you have read and accept our Terms and Conditions and Privacy Policy, and understand that ${site.brand.name} is an advertising platform only.`,
} as const;

export type LegalDoc = {
  slug: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

const reviewNote =
  "This page is written in plain English and is marked for independent legal review. It does not constitute legal advice.";

export const legalDocs: LegalDoc[] = [
  {
    slug: "terms",
    title: "Terms and Conditions",
    intro: `These terms govern your use of ${site.brand.name}. ${reviewNote}`,
    sections: [
      {
        heading: "What we are",
        body: [
          legal.positioning,
          "We provide an advertising platform and directory. Any agreement to buy, sell, lease, source, fund or operate a property is made directly between users.",
        ],
      },
      {
        heading: "Accounts",
        body: [
          "You must give accurate registration details and keep your login secure. You are responsible for activity on your account.",
          "We may suspend or remove accounts that breach these terms, post misleading listings, or misuse contact details obtained through the platform.",
        ],
      },
      {
        heading: "Listings",
        body: [
          "Advertisers are solely responsible for the accuracy of every listing, including price, planning status, use class, capacity, lease terms and provider arrangements.",
          "Listings may be reviewed, edited, paused or removed by us. Listings depend on an active membership; where a membership lapses, listings become inactive rather than deleted.",
        ],
      },
      {
        heading: "Payments",
        body: [
          legal.checkout,
          "Subscriptions renew automatically until cancelled. Card details are handled by our payment provider and are never stored by us.",
        ],
      },
      {
        heading: "Liability",
        body: [
          "We do not guarantee listing accuracy, availability, rental income, planning outcomes, provider performance or investment returns.",
          "Nothing in these terms excludes liability that cannot be excluded by law.",
        ],
      },
      {
        heading: "Contact",
        body: [`Questions about these terms: ${site.contact.email}`],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    intro: `How ${site.brand.name} collects and uses personal data under UK GDPR. ${reviewNote}`,
    sections: [
      {
        heading: "Information we collect",
        body: [
          "Account information: name, email address, phone number, organisation and account type.",
          "Payment information: subscription and transaction records. Card details are processed by our payment provider and are not stored by us.",
          "Communications: enquiries, messages and support correspondence sent through the platform.",
          "Usage and analytics: pages viewed, listings saved, searches run and device information.",
          "Cookies: see our Cookie Policy for categories and controls.",
          "Marketing preferences: newsletter and alert settings you choose in your account.",
        ],
      },
      {
        heading: "Legal basis",
        body: [
          "Contract: to operate your account, listings, memberships and enquiries.",
          "Legitimate interests: to secure, improve and analyse the platform and prevent misuse.",
          "Consent: for nonessential cookies and marketing emails, which you can withdraw at any time.",
          "Legal obligation: for accounting, tax and fraud prevention records.",
        ],
      },
      {
        heading: "Sharing and processors",
        body: [
          "We share data with service providers who host the platform, process payments, send email and provide analytics. They act on our instructions under contract.",
          "When you send an enquiry, your message and contact details are shared with the advertiser so they can reply to you directly.",
        ],
      },
      {
        heading: "Retention",
        body: [
          "Account and billing records are kept while your account is active and for as long as legally required afterwards. Analytics data is kept in aggregated form.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "You may request access, correction, deletion, restriction, portability, or object to processing, and you may withdraw consent to marketing at any time.",
          "You may also complain to the Information Commissioner's Office.",
          `To exercise any right, contact ${site.contact.email}.`,
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    intro: `How we use cookies and similar technologies. ${reviewNote}`,
    sections: [
      {
        heading: "Categories",
        body: [
          "Necessary: sign in, security and core functionality. These always run.",
          "Functional: remembering preferences such as saved filters and layout choices.",
          "Analytics: understanding which pages and listings are used, in aggregate.",
          "Marketing: measuring campaigns and showing relevant advertising.",
        ],
      },
      {
        heading: "Your control",
        body: [
          "Nonessential cookies are not set until you consent. You can change your choices at any time using the Cookie preferences link in the footer, or by clearing cookies in your browser.",
        ],
      },
    ],
  },
  {
    slug: "investment-disclaimer",
    title: "Investment Disclaimer",
    intro: reviewNote,
    sections: [
      {
        heading: "No advice",
        body: [
          "Nothing on this platform is financial, investment, mortgage, tax or legal advice, and no content is a personal recommendation.",
          "Yields, returns, rents and costs shown anywhere on the platform are estimates based on assumptions supplied by users or advertisers.",
          "Property values and rental income can fall as well as rise. Obtain independent professional advice before committing to any transaction.",
        ],
      },
    ],
  },
  {
    slug: "listing-disclaimer",
    title: "Listing Disclaimer",
    intro: reviewNote,
    sections: [
      { heading: "Information supplied by the advertiser", body: [legal.listing] },
      {
        heading: "Planning and regulation",
        body: [
          "Publication does not confirm C2 suitability, planning permission, lawful use, Ofsted or CQC registration, fire safety compliance or building control approval.",
        ],
      },
    ],
  },
  {
    slug: "ai-calculator-disclaimer",
    title: "AI Deal Calculator Disclaimer",
    intro: reviewNote,
    sections: [{ heading: "Estimates only", body: [legal.calculator] }],
  },
  {
    slug: "professional-services-disclaimer",
    title: "Professional Services Disclaimer",
    intro: reviewNote,
    sections: [
      { heading: "Paid directory listings", body: [legal.professional] },
      {
        heading: "Your checks",
        body: [
          "Confirm qualifications, registrations, professional indemnity insurance and terms of engagement directly with any professional before instructing them.",
        ],
      },
    ],
  },
];

export const legalDocBySlug: Record<string, LegalDoc> = Object.fromEntries(
  legalDocs.map((d) => [d.slug, d]),
);
