import type { PropertyRow } from "@/lib/properties";

export type AvailabilityStatus = "available" | "under_offer" | "let_or_sold" | "unconfirmed";

export type AvailabilitySource =
  | "owner_dashboard"
  | "admin_review"
  | "admin_flag"
  | "initial_publish"
  | "reminder_timeout";

export type AvailabilityAction =
  | "confirm_available"
  | "mark_under_offer"
  | "mark_let_or_sold"
  | "flag_unconfirmed"
  | "withdraw";

export type PropertyWithAvailability = PropertyRow & {
  availability_status?: AvailabilityStatus | null;
  availability_confirmed_at?: string | null;
  availability_confirmed_source?: string | null;
  availability_reminder_sent_at?: string | null;
  availability_flag_reason?: string | null;
  first_published_at?: string | null;
};

export const REMINDER_AFTER_DAYS = 30;
export const UNCONFIRM_AFTER_REMINDER_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const availabilityLabels: Record<AvailabilityStatus, string> = {
  available: "Available",
  under_offer: "Under offer",
  let_or_sold: "Let / Sold",
  unconfirmed: "Availability unconfirmed",
};

export function getAvailabilityStatus(property: PropertyWithAvailability): AvailabilityStatus {
  return property.availability_status ?? "available";
}

/**
 * Default active public inventory only includes published listings that are
 * confirmed available or under offer. Unconfirmed, let/sold, and withdrawn/archived
 * listings are excluded from active search.
 */
export function isActivePublicListing(property: PropertyWithAvailability): boolean {
  if (property.status !== "published") return false;
  const avail = getAvailabilityStatus(property);
  return avail === "available" || avail === "under_offer";
}

/**
 * Let/sold, unconfirmed, or non-published listings must not invite fresh enquiries.
 */
export function canAcceptFreshEnquiry(property: PropertyWithAvailability): boolean {
  return isActivePublicListing(property);
}

export type StalenessState =
  | "fresh"
  | "needs_reminder"
  | "reminder_pending"
  | "should_unconfirm"
  | "unconfirmed"
  | "closed";

export function evaluateStaleness(
  property: PropertyWithAvailability,
  now: Date = new Date(),
): StalenessState {
  if (property.status !== "published") return "closed";
  const avail = getAvailabilityStatus(property);
  if (avail === "let_or_sold") return "closed";
  if (avail === "unconfirmed") return "unconfirmed";

  const nowMs = now.getTime();
  const confirmedIso = property.availability_confirmed_at ?? property.updated_at ?? property.created_at;
  const confirmedMs = new Date(confirmedIso).getTime();

  if (property.availability_reminder_sent_at) {
    const reminderMs = new Date(property.availability_reminder_sent_at).getTime();
    if (confirmedMs < reminderMs) {
      if (nowMs - reminderMs >= UNCONFIRM_AFTER_REMINDER_DAYS * MS_PER_DAY) {
        return "should_unconfirm";
      }
      return "reminder_pending";
    }
  }

  if (nowMs - confirmedMs >= REMINDER_AFTER_DAYS * MS_PER_DAY) {
    return "needs_reminder";
  }

  return "fresh";
}

export function isStaleOrConflicting(
  property: PropertyWithAvailability,
  now: Date = new Date(),
): boolean {
  if (property.status !== "published") return false;
  if (property.availability_flag_reason) return true;
  const state = evaluateStaleness(property, now);
  return (
    state === "needs_reminder" ||
    state === "reminder_pending" ||
    state === "should_unconfirm" ||
    state === "unconfirmed"
  );
}

export interface AvailabilityTransitionPatch {
  status?: PropertyRow["status"];
  availability_status: AvailabilityStatus;
  availability_confirmed_at?: string;
  availability_confirmed_source: AvailabilitySource;
  availability_reminder_sent_at?: null;
  availability_flag_reason?: string | null;
}

/**
 * Pure state-transition builder for owner dashboard and admin review actions.
 * Flagging conflicting availability sets `unconfirmed` without inferring `let_or_sold`.
 * Withdrawing archives the listing while preserving the record and its enquiries.
 */
export function buildAvailabilityTransition(
  action: AvailabilityAction,
  source: AvailabilitySource,
  now: Date = new Date(),
  flagReason?: string | null,
): AvailabilityTransitionPatch {
  const iso = now.toISOString();

  switch (action) {
    case "confirm_available":
      return {
        availability_status: "available",
        availability_confirmed_at: iso,
        availability_confirmed_source: source,
        availability_reminder_sent_at: null,
        availability_flag_reason: null,
      };
    case "mark_under_offer":
      return {
        availability_status: "under_offer",
        availability_confirmed_at: iso,
        availability_confirmed_source: source,
        availability_reminder_sent_at: null,
        availability_flag_reason: null,
      };
    case "mark_let_or_sold":
      return {
        availability_status: "let_or_sold",
        availability_confirmed_at: iso,
        availability_confirmed_source: source,
        availability_reminder_sent_at: null,
        availability_flag_reason: null,
      };
    case "flag_unconfirmed":
      return {
        availability_status: "unconfirmed",
        availability_confirmed_source: source,
        availability_flag_reason: flagReason?.trim() || "Flagged for owner availability review",
      };
    case "withdraw":
      return {
        status: "archived",
        availability_status: "let_or_sold",
        availability_confirmed_at: iso,
        availability_confirmed_source: source,
        availability_reminder_sent_at: null,
      };
  }
}

export function formatLastConfirmed(property: PropertyWithAvailability): string {
  const avail = getAvailabilityStatus(property);
  if (avail === "unconfirmed") return "Availability unconfirmed";
  const iso = property.availability_confirmed_at ?? property.reviewed_at ?? property.created_at;
  if (!iso) return "Availability unconfirmed";
  const formatted = new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (avail === "let_or_sold") return `Marked let/sold ${formatted}`;
  if (avail === "under_offer") return `Under offer · confirmed ${formatted}`;
  return `Confirmed ${formatted}`;
}

/**
 * Counts distinct listings whose `first_published_at` falls in the given UTC year/month (1-12).
 * Ignores drafts, pending submissions, and re-publications of previously published listings.
 */
export function countMonthlyFirstPublished(
  listings: PropertyWithAvailability[],
  year: number,
  month: number,
): number {
  const ids = new Set<string>();
  for (const item of listings) {
    if (!item.first_published_at) continue;
    const d = new Date(item.first_published_at);
    if (d.getUTCFullYear() === year && d.getUTCMonth() + 1 === month) {
      ids.add(item.id);
    }
  }
  return ids.size;
}
