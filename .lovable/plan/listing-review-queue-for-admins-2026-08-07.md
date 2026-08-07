# Listing review queue for admins

Right now there is nowhere in the site to review a submitted listing. When someone
submits through "List your property" the listing is saved with a **pending** status,
which hides it from the public search until an admin approves it — but the admin page
only shows the member directory, so pending listings sit invisible.

There is currently **1 listing waiting for review**: "Cavendish", submitted today.

## What gets built

A **Listing review** area for admins, reachable from the dashboard and the admin page.

- A queue of every listing that is not yet live, grouped by state: awaiting review,
  changes requested, drafts, paused/archived.
- Each row shows the title, town, transaction (buy/lease), price or rent, planning
  status, who submitted it, and when.
- Open a listing to see the full submission exactly as a buyer would: photo slideshow,
  description, specification, features, planning reference, and the submitter's contact
  details.
- Actions on each listing:
  - **Approve and publish** — makes it live in search.
  - **Request changes** — sets it back to the advertiser with a note explaining what to fix.
  - **Reject** and **Archive** for listings that shouldn't go live.
  - **Feature** toggle for premium/featured placement.
- A count badge on the dashboard so new submissions are obvious without hunting.

The advertiser sees the outcome on their own dashboard: status label on their listing,
plus the note when changes are requested.

## Technical notes

- New route `src/routes/_authenticated/admin.listings.tsx` (queue) and a detail view
  for a single submission, both gated on the `admin` role like the existing member admin.
- Reuse `PropertyGallery` and the existing `propertyImagesQuery` for photos.
- Database migration: add a `review_note` column and `reviewed_at` / `reviewed_by` to
  `properties`, plus an RLS policy so admins can read every listing regardless of status
  (owners already can read their own).
- Status transitions use the existing `listing_status` enum
  (`pending`, `changes_requested`, `published`, `rejected`, `archived`) — no new states.
- Dashboard gains a pending-review count for admins, alongside the unread-messages count.

## Not included

- Email notifications to the advertiser on approve/reject (can be added later).
- Automatic expiry of published listings.
