# Admin-only access audit and hardening

I checked every admin surface (Member admin, Listings admin, listing edit) and the database rules behind them.

## What is already safe

- **Admin pages** — `/admin` and `/admin-listings` both check the signed-in user's role in the roles table and show "You need admin access" otherwise. The new "Listings admin" nav link only renders for admins.
- **Admin-only data functions** — the member directory and the listing-owner email lookup both refuse to return anything unless the caller is an admin, so a non-admin cannot pull other people's emails even by calling the backend directly.
- **Granting/removing admin** — only an existing admin can add or remove roles. New sign-ups can never make themselves admin; the sign-up trigger forces operator or advertiser.
- **Deleting, unpublishing and editing other people's listings** — the database only allows this for the listing's owner or an admin.
- **Enquiries and messages** — readable only by the sender, the listing owner, or an admin.

## Two real gaps found (backend rules, not the UI)

The pages look right, but the database still allows a normal signed-in user to do two things by calling the backend directly (bypassing the site):

1. **Self-award a paid membership.** The "update my own profile" rule lets a user change their own membership tier, expiry, verified badge, account type, and admin notes — fields only admins should control.
2. **Self-publish a listing.** The "owners can update their own listings" rule lets an owner set their listing to Published and mark it Featured, skipping admin review entirely.

## Fix

A single database migration adding two guard triggers:

- **Profiles guard** — when a non-admin updates their own profile, force `membership`, `membership_expires_at`, `verified`, `account_type`, and `admin_notes` to keep their existing values. Admins are unaffected.
- **Properties guard** — when a non-admin updates a listing, block changes to `featured`, `review_note`, `reviewed_at`, `reviewed_by`, and restrict `status` transitions to owner-safe ones (draft, pending, paused, archived). An owner can pause or resubmit but can never set `published` or `rejected`; editing a live listing sends it back to `pending` for re-review. Admins keep full control.

Both triggers use the existing `has_role` check, so no policy rewrite is needed and nothing in the app UI changes.

## Verification after the migration

- Sign in as a normal account and confirm profile edits still save, but membership stays as-is.
- Confirm a submitted listing still lands in "Awaiting review" and cannot be published by its owner.
- Confirm the admin account can still publish, feature, request changes, and change memberships.
- Re-run the database security linter.
