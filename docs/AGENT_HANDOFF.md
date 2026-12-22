# Agent Handoff — C2 Property Connect (`c2propertyconnect.co.uk`)

## Listing Availability Freshness, Owner Confirmation & Stale Listing Review

**Branch:** `feat/listing-availability-freshness` (separate from Phase 1 PR #1)
**Status:** Ready for review & merge (PR open on GitHub)

### What Shipped
1. **Extended `public.properties` Schema** (`supabase/migrations/20261222000100_listing_availability_freshness.sql`):
   - Added `availability_status` enum (`available`, `under_offer`, `let_or_sold`, `unconfirmed`), `availability_confirmed_at`, `availability_confirmed_source`, `availability_reminder_sent_at`, `availability_flag_reason`, and immutable `first_published_at` (with trigger + backfill).
   - Added `public.process_stale_listing_availability()` helper for scheduled 30-day single reminder + 7-day unanswered auto-unconfirm (never inferring `let_or_sold` from third-party portals).
   - Reuses existing `properties` authentication and RLS; retains all listing records and enquiries when withdrawn or marked let/sold.
2. **Owner Dashboard & Admin Review**:
   - **Owner Dashboard (`/dashboard`)**: 1-click **Confirm available**, **Under offer**, **Let / Sold**, and **Withdraw** controls with timestamp & `owner_dashboard` source tracking, plus review flag alerts.
   - **Admin Listings (`/admin-listings`)**: Summary KPI strip (**New this month (first published)**, **Stale / conflicting**, **Unconfirmed (hidden)**, **Confirmed in last 30d**), dedicated **Stale / conflicting** filter tab, confirmation activity metadata, and 1-click **Confirm available / Under offer / Let / Sold / Flag for review / Withdraw** actions.
3. **Public Search, Cards & Detail Pages**:
   - `fetchProperties()` filters active public inventory to `status === "published"` AND `availability_status` in `("available", "under_offer")` — hiding `unconfirmed`, `let_or_sold`, and withdrawn listings from default active search.
   - `ListingCard` and `/properties/$id` display clear last-confirmed dates (`formatLastConfirmed`).
   - `/properties/$id` blocks fresh enquiries on `let_or_sold`, `unconfirmed`, and withdrawn listings.

### Verification
- `node --test src/lib/availability.test.ts`: All 5 test suites passed (High Wycombe conflict flag without falsely declaring let, owner confirm returning to active search, withdrawn/let-sold exclusion & enquiry block, 30d/37d staleness rules, monthly distinct `first_published_at` counting).
- `npx tsc --noEmit`: Passed with 0 errors.

### Production Deployment & Verification Steps
1. Apply `supabase/migrations/20261222000100_listing_availability_freshness.sql` in Supabase.
2. Schedule `select * from public.process_stale_listing_availability();` daily (via Supabase Cron / Edge Function) to send the single 30-day owner reminder and unconfirm after 7 unanswered days.
3. In `/admin-listings`, locate the £6,000 High Wycombe listing and click **Flag for review** — confirm it moves to `unconfirmed` (removed from active search) without marking it let/sold.
