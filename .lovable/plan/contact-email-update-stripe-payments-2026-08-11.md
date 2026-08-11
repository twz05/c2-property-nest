# Contact email update + Stripe payments

## 1. Contact email

Change the site contact address to `contact@c2propertyconnect.co.uk` in the central brand config (`src/config/site.ts`), which already feeds the footer link. Then surface it consistently where people expect to find it:

- Footer (already wired) and a "Contact us" line in the header-less pages that mention getting in touch.
- Pricing page and Operators page CTAs ("Talk to the team") get a mailto link to the same address.
- Enquiry/listing confirmation copy references the address for support.

## 2. Payments (Stripe)

Charging for two things, per your answers:

**A. Listing packages (one-off)** — Standard £99 / Featured £249 / Homepage Featured £499. Payment is taken **before the listing is submitted for review**: the owner fills the listing wizard, the listing is saved as a draft, they are sent to Stripe checkout, and only on successful payment does the listing move to "Awaiting review" for admin approval. Unpaid drafts stay as drafts and can be paid later from the dashboard.

**B. Operator memberships (subscription)** — Starter £49/mo and Professional £149/mo, recurring. On successful subscription the member's plan is upgraded automatically; on cancellation or failed payment it reverts to Free. Admins can still grant complimentary memberships by hand, which overrides billing.

Free plan stays free. Admin-created listings skip payment.

### What you'll see
- Pricing and Operators pages get working "Choose this package" / "Subscribe" buttons.
- Dashboard gains a Billing section: current membership, package paid per listing, invoice history link, and a manage-subscription button.
- Admin listings view shows payment status and package tier per listing.

### Technical notes
- Enable Lovable's built-in Stripe payments (test environment first — no real money until you claim the account and go live). Stripe is set up with full compliance handling, so tax calculation, collection, disputes and buyer support are handled for you; this can be turned off later.
- Create Stripe products/prices for the three listing packages (one-time) and two membership tiers (recurring), each with the correct tax code.
- New tables: `listing_payments` (listing_id, package, stripe_session_id, amount, status) and `subscriptions` (user_id, tier, stripe_customer_id, stripe_subscription_id, status, current_period_end), both with RLS scoped to the owner plus admin read, and explicit grants.
- Checkout sessions created via `createServerFn` with `requireSupabaseAuth`; Stripe webhook handled at `src/routes/api/public/webhooks/stripe.ts` with signature verification, writing payment/subscription state and flipping listing status to `pending` on paid.
- `profiles.membership` is updated only by the webhook or an admin; the existing admin-field guard trigger stays in place.
- Submission flow in `src/routes/list-your-property.tsx` and `src/components/site/property-form.tsx` adds a package-selection step before checkout.

### Order of work
1. Email change across the site.
2. Enable Stripe, create the five products.
3. Database tables and webhook.
4. Listing package checkout wired into the submission wizard.
5. Membership subscribe/manage on Pricing and Operators, plus dashboard billing.
