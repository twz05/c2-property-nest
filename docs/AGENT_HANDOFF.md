# Agent Handoff — C2 Property Connect (`c2propertyconnect.co.uk`)

This document coordinates engineering releases with **GPT Dot** (Growth & Outreach) and tracks live routes, conversion funnels, manual deployment steps, and outreach angles.

---

## Phase 1 — Conversion Unblock, Founding Partner Placements & 2-Min Listing Flow

**Branch:** `feat/phase-1-conversion-and-monetization`

### (a) Live Public Routes
- `/` — Homepage (updated authority copy: *"Curated C2 children's home opportunities across the UK."*)
- `/properties` — Public C2 property search & filters
- `/properties/$id` — Public property detail preview with gated high-value fields (planning reference, full description, direct enquiry via unlock modal) + 1-click digital NDA for Discreet / Off-Market listings + contextual Founding Planning Partner card on C2 Potential / Planning Submitted listings
- `/services` — Public Professional Services directory (unblocked for SEO, supports `?category=` filter, `is_founding_partner` badge & priority sort)
- `/services/$slug` — Public service provider profile with Founding Partner badge & direct enquiry form
- `/deal-calculator` — Public C2 AI Deal Calculator with Founding Finance Partner placement + email lead magnet to unlock 5-year yield/cashflow breakdown & CSV download
- `/list-your-property` — Fast 3-step (< 2 min) mobile-friendly property listing flow with Discreet / Off-Market Mode toggle
- `/wanted` — Operator Wanted mandates
- `/guides`, `/pricing`, `/auth`, `/legal/$doc`

### (b) Newly Shipped Features & Conversion Funnels
1. **SEO & Public Browsing Unblocked**: `/services`, `/services/$slug`, and `/deal-calculator` are now sitemap-enabled (`staticData.sitemap = true`) with zero login walls. High-value listing data (planning reference, full description, direct enquiry) opens a high-converting unlock modal (`UpgradeGate`).
2. **Authority Copy**: Replaced early-stage marketplace disclaimer on `/` with *"Curated C2 children's home opportunities across the UK."*
3. **Founding Partner Placements**:
   - `is_founding_partner` badge & priority sort on `/services` and `/services/$slug`.
   - Contextual **Founding Planning Partner** card under `c2_potential` and `planning_submitted` listings on `/properties/$id`.
   - Contextual **Founding Finance Partner** card inside `/deal-calculator`.
4. **2-Minute Multi-Step Listing Flow + Discreet / Off-Market Mode**:
   - Streamlined `PropertyForm` into 3 mobile-friendly steps (`1. Essentials` → `2. Specs & Privacy` → `3. Photos & Submit`).
   - Added `is_discreet` toggle that blurs exterior photos and hides the outward postcode until a signed-in member ticks the 1-click digital NDA checkbox (`nda_acceptances`).
5. **AI Deal Calculator Lead Magnet**:
   - Publicly usable calculator; requires an email address to unlock the 5-year CPI/RPI cashflow projection table and download the CSV appraisal pack (saved to `calculator_leads`).

### (c) Required Manual Steps
1. Apply Supabase migration: `supabase/migrations/20261217000100_phase1_founding_partners_discreet_leads.sql` (adds `service_providers.is_founding_partner`, `properties.is_discreet`, `public.nda_acceptances`, and `public.calculator_leads` with RLS policies).
2. Mark your Founding Planning Partner and Founding Finance Partner rows in `public.service_providers` with `is_founding_partner = true`.

### (d) Suggested LinkedIn / Outreach Angles for GPT Dot
- **For Landlords & Sourcers**: *"Worried about neighbours or tenants seeing your C2 property online? We just launched Discreet / Off-Market Mode — exterior photos and postcodes stay blurred until a verified operator signs a 1-click digital NDA. List in under 2 minutes."*
- **For Investors & Operators**: *"Run any UK children's home deal through our free C2 Deal Calculator (gross/net yield, DSCR, stress tests) and download the 5-year cashflow CSV pack for your lender."*
- **For Founding Partners (Planning & Finance)**: *"We now embed contextual Founding Partner callouts directly under C2 Potential listings and inside the C2 Deal Calculator — capturing operators and investors at the exact moment they need planning or commercial finance."*
