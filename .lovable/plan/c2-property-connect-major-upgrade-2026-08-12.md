# C2 Property Connect — major upgrade

This is a very large brief. Building it well means shipping it in phases rather than one giant change. Everything already working (listings, admin, messages, Stripe, image galleries) stays.

## Phase 1 — Brand, homepage, legal and pricing (first delivery)

- **Navy / gold / white redesign** across the whole site: new colour tokens, refined typography, premium corporate feel, applied to header, footer, cards, buttons, forms.
- **New homepage**: full-width hero with a high-quality specialist property image, headline "Connect with Specialist Property Opportunities Across the UK", Browse Properties / List a Property / Join buttons, and an expanded search panel (location, property type, price, bedrooms, places, current use, intended use, planning status, buy or lease, off-market, provider attached).
- Homepage sections: featured listings, latest opportunities, professional services teaser, how it works, membership benefits, AI Deal Calculator teaser, newsletter signup, trust/disclaimer block.
- **Legal positioning**: central disclaimer text used on the footer, property pages, signup, checkout and enquiries. New pages: Terms, Privacy Policy, Cookie Policy, Investment Disclaimer, Listing Disclaimer, AI Calculator Disclaimer, Professional Services Disclaimer.
- **GDPR cookie banner** with Accept all / Reject non-essential / Manage preferences and reopen link in footer.
- **New membership structure and pricing page**: Free / Connect (£29 or £250) / Pro Insights (£49 or £450); Professional Listing (£99 or £799) / Unlimited (£199 or £999); Professional Services (£49 or £399), with annual savings shown. Stripe products and prices created for every tier.
- Contact email already centralised in config — extended to all new pages and emails.

## Phase 2 — Memberships, listings and gating

- Plan model in the database (tier, interval, status, listing allowance), Stripe checkout for all new tiers, billing dashboard (change plan, cancel, invoices, next payment, discount code).
- **Gated listing detail**: free users see images, area, price, bedrooms, places; address, financials, contact, brochures and planning detail locked behind Connect with upgrade prompts.
- Listing fields expanded (current/intended use class, planning status, places, sourcing fee, lease info, works estimate, documents), statuses (available, under offer, sold, let, reserved, withdrawn, expired) and admin-controlled badges.
- **Listing expiry tied to membership**: listings become "Inactive – membership required" when a subscription lapses, reactivate on renewal, reminder emails at 14/7/3 days, expiry and 3 days after.
- **Founding 100**: automatic counter of approved free listings, admin override and configuration.
- Saved searches, saved properties, alerts, listing analytics (views, saves, enquiries, contact clicks, downloads, days live).

## Phase 3 — Professional services and advertising

- Professional directory with all categories, profile pages (logo, about, coverage, services, contact, links, images), £49/£399 membership, enquiry button, contextual placement on property pages and search.
- Advertising system: packages, creatives, dates, destination URLs, approval, impressions/clicks, pause, "Sponsored" marking, plus an Advertise With Us page and self-service purchase.

## Phase 4 — AI Deal Calculator (Pro Insights)

- Five-step flow (Property & strategy, Purchase & finance, Conversion costs, Income & expenses, Review) with autosave, progress indicator and mobile-first controls.
- **All financial maths deterministic in code**: acquisition, conversion with contingency, finance (amortising and interest-only, manual override), cash required, NOI, cash flow, gross/net yield, cash-on-cash, DSCR, break-even rent and interest-rate break point, payback, cost per bedroom/place.
- Stress testing sliders (rent, rate, conversion cost, price, void months) recalculating live; Conservative / Base / Optimistic scenario tabs with editable assumptions.
- Deal Indicators by category (no single investment score), AI Deal Review for interpretation only with strict guardrails, graceful failure that never loses the calculations.
- Save, name, duplicate, delete analyses; compare up to three; export report; "Analyse this deal" from listings prefilled; preview + upgrade CTA for non-Pro users.
- Simple mortgage calculator in the investor area.

## Phase 5 — Admin, newsletter, discounts, SEO

- Admin: users, listings, memberships and pricing, founding 100, professionals, advertising, discount codes, calculator settings, and an analytics dashboard (users, paid members, MRR/ARR, churn, listings, enquiries, revenue).
- Monthly newsletter compiler with admin review, segmentation, preferences and unsubscribe.
- Discount code engine (percent, fixed, first month free, trial, annual, founding) applied at checkout.
- SEO: keyword landing pages, per-listing slugs and metadata, Open Graph images, structured data, sitemap, canonicals.

## Technical notes

- Colour and typography changes go through design tokens in `src/styles.css`; no hardcoded colours in components.
- New tables for plans/entitlements, professionals, adverts, discount codes, saved searches, listing analytics, newsletters and saved analyses, each with RLS and grants.
- Calculator maths lives in a pure, unit-testable module; AI is called only after numbers are computed and receives them as fixed inputs.
- Emails and scheduled jobs (expiry reminders, newsletter) run from server routes.

I will start with Phase 1 and continue through the phases in order.
