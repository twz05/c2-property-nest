# Admin listings control centre

Goal: one admin page where you see every listing on the site — who posted it, their contact details, who has enquired — and can add, edit, change status, or delete any of them.

## What changes

### 1. Easier to find
- Add a **Listings admin** link in the top navigation account menu (admin accounts only), alongside Dashboard, so you never have to hunt for it.

### 2. Filter tabs instead of long stacked groups
Top of the page gets tabs with counts: All, Live, Awaiting review, Changes requested, Drafts, Paused, Rejected, Archived. "Live" shows everything currently public, including the demo listings that have no owner.
- Plus a search box (title, town, postcode, owner name or email).

### 3. Full listing rows
Each row keeps the current summary and owner block (name, email, organisation, phone) and gains:
- **Enquiries (n)** badge. Expanding shows each enquiry: sender name, email, phone, organisation, message, date, and status — with a link into the message thread so you can reply.
- **Status dropdown** to move a listing to any state directly (Draft, Awaiting review, Changes requested, Published, Paused, Rejected, Archived) rather than only approve/unpublish.
- **Edit** button.
- Existing Feature, Review notes, and Delete actions stay.

### 4. Edit any listing
- New page at `/listings/$id/edit` that reuses the same form as the property submission wizard, pre-filled with the listing's current data, including image upload/reorder/removal.
- Admins can edit any listing; owners can edit their own. Reached from the admin page and from the customer dashboard's own-listings list.
- "Add a listing" from the admin page keeps working and, once saved, the admin can publish it straight away.

## Technical notes
- No database changes required: existing policies already let admins read, update and delete any property, read all enquiries, and read owner emails via `admin_listing_owners()`.
- Refactor the current wizard form body out of `src/routes/list-your-property.tsx` into a shared `PropertyForm` component used by both create and edit routes, so the two never drift.
- Enquiry counts fetched in one query grouped by `property_id`; enquiry detail loaded lazily when a row is expanded.
- Admin page state (tab + search) held locally; mutations invalidate the `admin-listings`, `properties`, and `property` query keys.
