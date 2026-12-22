import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAvailabilityTransition,
  canAcceptFreshEnquiry,
  countMonthlyFirstPublished,
  evaluateStaleness,
  isActivePublicListing,
  isStaleOrConflicting,
  type PropertyWithAvailability,
} from "./availability.ts";

function makeListing(overrides: Partial<PropertyWithAvailability> = {}): PropertyWithAvailability {
  return {
    id: "prop-high-wycombe",
    title: "High Wycombe C2 Home",
    slug: "high-wycombe-c2-home",
    status: "published",
    transaction: "lease",
    c2_status: "c2_approved",
    property_type: "detached",
    town: "High Wycombe",
    outward_postcode: "HP11",
    region: "South East",
    bedrooms: 5,
    bathrooms: 3,
    capacity: 4,
    price: null,
    rent_pcm: 6000,
    created_at: "2026-11-01T10:00:00Z",
    updated_at: "2026-11-01T10:00:00Z",
    reviewed_at: "2026-11-01T12:00:00Z",
    reviewed_by: "admin-1",
    owner_id: "owner-1",
    county: "Buckinghamshire",
    local_authority: "Buckinghamshire",
    cover_image_url: null,
    description: null,
    summary: null,
    floor_area_sqft: null,
    planning_reference: null,
    review_note: null,
    expires_at: null,
    featured: false,
    is_demo: false,
    annex: false,
    epc_available: false,
    floorplan_available: false,
    garden: true,
    parking: true,
    planning_docs_available: false,
    staff_accommodation: true,
    vacant_possession: true,
    availability_status: "available",
    availability_confirmed_at: "2026-12-01T10:00:00Z",
    availability_confirmed_source: "owner_dashboard",
    availability_reminder_sent_at: null,
    availability_flag_reason: null,
    first_published_at: "2026-12-01T10:00:00Z",
    ...overrides,
  };
}

test("High Wycombe can be flagged for owner review without falsely declaring it let/sold", () => {
  const base = makeListing();
  const patch = buildAvailabilityTransition(
    "flag_unconfirmed",
    "admin_flag",
    new Date("2026-12-22T21:00:00Z"),
    "OpenRent ref 1573128 says let agreed on 10 Dec; another portal still advertises it",
  );
  assert.equal(patch.availability_status, "unconfirmed");
  assert.notEqual(patch.availability_status, "let_or_sold");
  assert.equal(patch.availability_confirmed_source, "admin_flag");

  const flagged: PropertyWithAvailability = { ...base, ...patch };
  assert.equal(isActivePublicListing(flagged), false);
  assert.equal(canAcceptFreshEnquiry(flagged), false);
  assert.equal(isStaleOrConflicting(flagged, new Date("2026-12-22T21:00:00Z")), true);
});

test("Confirmed available listing returns to active search and accepts enquiries", () => {
  const unconfirmed = makeListing({
    availability_status: "unconfirmed",
    availability_flag_reason: "Conflicting portal advert",
  });
  assert.equal(isActivePublicListing(unconfirmed), false);

  const patch = buildAvailabilityTransition(
    "confirm_available",
    "owner_dashboard",
    new Date("2026-12-22T21:30:00Z"),
  );
  const confirmed: PropertyWithAvailability = { ...unconfirmed, ...patch };
  assert.equal(confirmed.availability_status, "available");
  assert.equal(confirmed.availability_flag_reason, null);
  assert.equal(confirmed.availability_confirmed_source, "owner_dashboard");
  assert.equal(isActivePublicListing(confirmed), true);
  assert.equal(canAcceptFreshEnquiry(confirmed), true);
});

test("Withdrawn and let/sold listings do not appear in active search or invite enquiries", () => {
  const base = makeListing();
  const withdrawn: PropertyWithAvailability = {
    ...base,
    ...buildAvailabilityTransition("withdraw", "owner_dashboard"),
  };
  assert.equal(withdrawn.status, "archived");
  assert.equal(isActivePublicListing(withdrawn), false);
  assert.equal(canAcceptFreshEnquiry(withdrawn), false);

  const letSold: PropertyWithAvailability = {
    ...base,
    ...buildAvailabilityTransition("mark_let_or_sold", "owner_dashboard"),
  };
  assert.equal(letSold.availability_status, "let_or_sold");
  assert.equal(isActivePublicListing(letSold), false);
  assert.equal(canAcceptFreshEnquiry(letSold), false);
});

test("30-day reminder and 7-day unanswered timeout mark listing for unconfirmation", () => {
  const listing = makeListing({ availability_confirmed_at: "2026-11-01T10:00:00Z" });
  assert.equal(evaluateStaleness(listing, new Date("2026-11-20T10:00:00Z")), "fresh");
  assert.equal(evaluateStaleness(listing, new Date("2026-12-02T10:00:00Z")), "needs_reminder");

  const reminded = makeListing({
    availability_confirmed_at: "2026-11-01T10:00:00Z",
    availability_reminder_sent_at: "2026-12-02T10:00:00Z",
  });
  assert.equal(evaluateStaleness(reminded, new Date("2026-12-05T10:00:00Z")), "reminder_pending");
  assert.equal(evaluateStaleness(reminded, new Date("2026-12-10T10:00:00Z")), "should_unconfirm");
});

test("Monthly distinct first_published_at excludes drafts and repeats", () => {
  const items = [
    makeListing({ id: "a", status: "published", first_published_at: "2026-12-03T09:00:00Z" }),
    makeListing({ id: "a", status: "published", first_published_at: "2026-12-03T09:00:00Z" }), // duplicate id
    makeListing({ id: "b", status: "draft", first_published_at: null }), // draft
    makeListing({ id: "c", status: "published", first_published_at: "2026-11-15T09:00:00Z" }), // prior month
    makeListing({ id: "d", status: "published", first_published_at: "2026-12-19T14:00:00Z" }),
  ];
  assert.equal(countMonthlyFirstPublished(items, 2026, 12), 2);
});
