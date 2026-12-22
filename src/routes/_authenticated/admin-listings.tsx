import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, Mail, Pencil, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PropertyGallery } from "@/components/site/property-gallery";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import {
  availabilityLabels,
  buildAvailabilityTransition,
  countMonthlyFirstPublished,
  evaluateStaleness,
  formatLastConfirmed,
  getAvailabilityStatus,
  isStaleOrConflicting,
  type AvailabilityAction,
} from "@/lib/availability";
import { c2StatusLabels, gbp, type PropertyRow } from "@/lib/properties";
import { propertyImagesQuery } from "@/lib/property-images";
import { cn } from "@/lib/utils";

type ListingStatus = Database["public"]["Enums"]["listing_status"];
type EnquiryRow = Database["public"]["Tables"]["enquiries"]["Row"];

const STATUS_LABELS: Record<ListingStatus, string> = {
  published: "Live",
  pending: "Awaiting review",
  changes_requested: "Changes requested",
  draft: "Draft",
  paused: "Paused",
  rejected: "Rejected",
  archived: "Archived",
  expired: "Expired",
};

const TABS: { key: ListingStatus | "all" | "stale_conflicting"; label: string }[] = [
  { key: "all", label: "All listings" },
  { key: "stale_conflicting", label: "Stale / conflicting" },
  { key: "published", label: "Live listings" },
  { key: "pending", label: "Awaiting review" },
  { key: "changes_requested", label: "Changes requested" },
  { key: "draft", label: "Drafts" },
  { key: "paused", label: "Paused" },
  { key: "rejected", label: "Rejected" },
  { key: "archived", label: "Archived" },
];

export const Route = createFileRoute("/_authenticated/admin-listings")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Listings admin | ${site.brand.name}` },
      { name: "description", content: "See, edit, publish or remove every listing on the site." },
      { property: "og:title", content: `Listings admin | ${site.brand.name}` },
      { property: "og:description", content: "See, edit, publish or remove every listing on the site." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ListingAdminPage,
});

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const money = (p: PropertyRow) =>
  p.transaction === "lease"
    ? p.rent_pcm
      ? `${gbp(Number(p.rent_pcm))} pcm`
      : "Rent on application"
    : p.price
      ? gbp(Number(p.price))
      : "Price on application";

function ListingAdminPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<ListingStatus | "all" | "stale_conflicting">("all");
  const [search, setSearch] = useState("");

  const isAdmin = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
  });

  const listings = useQuery({
    queryKey: ["admin-listings"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PropertyRow[];
    },
  });

  const owners = useQuery({
    queryKey: ["admin-listing-owners"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const [profilesRes, emailsRes] = await Promise.all([
        supabase.from("profiles").select("id, full_name, first_name, last_name, organisation, phone"),
        supabase.rpc("admin_listing_owners"),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (emailsRes.error) throw emailsRes.error;
      const emails = Object.fromEntries(
        (emailsRes.data ?? []).map((u: { id: string; email: string | null }) => [u.id, u.email]),
      );
      return Object.fromEntries(
        (profilesRes.data ?? []).map((p) => [p.id, { ...p, email: emails[p.id] ?? null }]),
      );
    },
  });

  const enquiries = useQuery({
    queryKey: ["admin-enquiries"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const grouped: Record<string, EnquiryRow[]> = {};
      for (const row of (data ?? []) as EnquiryRow[]) {
        (grouped[row.property_id] ??= []).push(row);
      }
      return grouped;
    },
  });

  const setStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      review_note,
    }: {
      id: string;
      status: ListingStatus;
      review_note?: string | null;
    }) => {
      const { error } = await supabase
        .from("properties")
        .update({
          status,
          review_note: review_note ?? null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      toast.success(
        vars.status === "published"
          ? "Listing is now live"
          : `Listing set to ${STATUS_LABELS[vars.status].toLowerCase()}`,
      );
      setNote("");
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleFeatured = useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase.from("properties").update({ featured }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeListing = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("property_images").delete().eq("property_id", id);
      const { error } = await supabase.from("properties").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Listing deleted");
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateAvailability = useMutation({
    mutationFn: async ({
      id,
      action,
      flagReason,
    }: {
      id: string;
      action: AvailabilityAction;
      flagReason?: string;
    }) => {
      const source = action === "flag_unconfirmed" ? "admin_flag" : "admin_review";
      const patch = buildAvailabilityTransition(action, source, new Date(), flagReason);
      const { error } = await supabase.from("properties").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      toast.success(
        vars.action === "flag_unconfirmed"
          ? "Flagged for owner availability review (removed from active search)"
          : vars.action === "confirm_available"
            ? "Availability confirmed — active in search"
            : vars.action === "withdraw"
              ? "Listing withdrawn (record & enquiries retained)"
              : "Availability status updated",
      );
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const all = useMemo(() => listings.data ?? [], [listings.data]);

  const now = useMemo(() => new Date(), []);
  const monthlyFirstPublished = useMemo(
    () => countMonthlyFirstPublished(all, now.getUTCFullYear(), now.getUTCMonth() + 1),
    [all, now],
  );
  const staleConflictingCount = useMemo(
    () => all.filter((l) => isStaleOrConflicting(l, now)).length,
    [all, now],
  );
  const confirmedRecentlyCount = useMemo(
    () =>
      all.filter(
        (l) => l.status === "published" && evaluateStaleness(l, now) === "fresh",
      ).length,
    [all, now],
  );
  const unconfirmedCount = useMemo(
    () =>
      all.filter(
        (l) => l.status === "published" && getAvailabilityStatus(l) === "unconfirmed",
      ).length,
    [all, now],
  );

  const ownerOf = (l: PropertyRow) => (l.owner_id ? owners.data?.[l.owner_id] : null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter((l) => {
      if (tab === "stale_conflicting") {
        if (!isStaleOrConflicting(l, now)) return false;
      } else if (tab !== "all" && l.status !== tab) {
        return false;
      }
      if (!q) return true;
      const owner = l.owner_id ? owners.data?.[l.owner_id] : null;
      const haystack = [
        l.title,
        l.town,
        l.outward_postcode,
        l.region,
        owner?.full_name,
        owner?.first_name,
        owner?.last_name,
        owner?.email,
        owner?.organisation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [all, tab, search, owners.data]);

  if (isAdmin.isLoading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-muted-foreground">Loading...</div>;
  }

  if (!isAdmin.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You need admin access to manage listings.
        </p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const pendingCount = all.filter((l) => l.status === "pending").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="size-5 text-primary" />
            <h1 className="font-display text-2xl font-bold">Listings admin</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Every listing on the site, who posted it, and who has enquired.
            {pendingCount > 0
              ? ` ${pendingCount} waiting for review.`
              : " Nothing is waiting for review."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link to="/list-your-property">Add a listing</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin">Member admin</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel p-4">
          <p className="text-xs text-muted-foreground">New this month (first published)</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">
            {monthlyFirstPublished}
          </p>
        </div>
        <div className="panel p-4">
          <p className="text-xs text-muted-foreground">Stale / conflicting</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-amber-600">
            {staleConflictingCount}
          </p>
        </div>
        <div className="panel p-4">
          <p className="text-xs text-muted-foreground">Unconfirmed (hidden)</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-destructive">
            {unconfirmedCount}
          </p>
        </div>
        <div className="panel p-4">
          <p className="text-xs text-muted-foreground">Confirmed in last 30d</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600">
            {confirmedRecentlyCount}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const count =
            t.key === "all"
              ? all.length
              : t.key === "stale_conflicting"
                ? staleConflictingCount
                : all.filter((l) => l.status === t.key).length;
          return (
            <Button variant="outline" size="sm"
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-md border border-border px-3 py-1.5 text-xs font-semibold transition-colors",
                tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-secondary",
              )}
            >
              {t.label} ({count})
            </Button>
          );
        })}
      </div>

      <Input
        className="mt-4 max-w-md"
        placeholder="Search by title, town, postcode, owner name or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {listings.isLoading ? (
        <div className="panel mt-8 h-40 animate-pulse bg-secondary/60" />
      ) : filtered.length === 0 ? (
        <div className="panel mt-8 p-10 text-center text-sm text-muted-foreground">
          No listings match this filter.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((l) => {
            const owner = ownerOf(l);
            const ownerName =
              owner?.full_name ||
              [owner?.first_name, owner?.last_name].filter(Boolean).join(" ") ||
              null;
            const rows = enquiries.data?.[l.id] ?? [];
            const isOpen = openId === l.id;
            return (
              <article key={l.id} className="panel p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-semibold">{l.title}</h3>
                      <span className="rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-semibold">
                        {STATUS_LABELS[l.status]}
                      </span>
                      <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-semibold">
                        {availabilityLabels[getAvailabilityStatus(l)]}
                      </span>
                      {l.featured ? (
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          Featured
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-[11px] font-semibold">
                        <Mail className="size-3" /> {rows.length} enquir
                        {rows.length === 1 ? "y" : "ies"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatLastConfirmed(l)}
                      {l.availability_confirmed_source
                        ? ` · source: ${l.availability_confirmed_source.replaceAll("_", " ")}`
                        : ""}
                      {l.first_published_at ? ` · first published ${when(l.first_published_at)}` : ""}
                    </p>
                    {l.availability_flag_reason ? (
                      <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                        Flag: {l.availability_flag_reason}
                      </p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        disabled={updateAvailability.isPending}
                        onClick={() =>
                          updateAvailability.mutate({ id: l.id, action: "confirm_available" })
                        }
                      >
                        Confirm available
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        disabled={updateAvailability.isPending}
                        onClick={() =>
                          updateAvailability.mutate({ id: l.id, action: "mark_under_offer" })
                        }
                      >
                        Under offer
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        disabled={updateAvailability.isPending}
                        onClick={() =>
                          updateAvailability.mutate({ id: l.id, action: "mark_let_or_sold" })
                        }
                      >
                        Let / Sold
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs text-amber-700"
                        disabled={updateAvailability.isPending}
                        onClick={() =>
                          updateAvailability.mutate({
                            id: l.id,
                            action: "flag_unconfirmed",
                            flagReason:
                              "Conflicting external portal availability — owner review requested",
                          })
                        }
                      >
                        Flag for review
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                        disabled={updateAvailability.isPending}
                        onClick={() => updateAvailability.mutate({ id: l.id, action: "withdraw" })}
                      >
                        Withdraw
                      </Button>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {l.town}
                      {l.outward_postcode ? `, ${l.outward_postcode}` : ""},{" "}
                      {l.transaction === "lease" ? "To lease" : "For sale"}, {money(l)}, {" "}
                      {c2StatusLabels[l.c2_status]}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {l.bedrooms} bed, {l.bathrooms} bath
                      {l.capacity ? `, capacity ${l.capacity}` : ""}, added {when(l.created_at)}
                    </p>
                    <p className="mt-1 text-xs">
                      <span className="text-muted-foreground">Listed by: </span>
                      <span className="font-medium">
                        {ownerName || (l.owner_id ? "Unnamed member" : "Platform listing")}
                      </span>
                      {owner?.email ? (
                        <>
                          {", "}
                          <a className="underline" href={`mailto:${owner.email}`}>
                            {owner.email}
                          </a>
                        </>
                      ) : null}
                      {owner?.organisation ? `, ${owner.organisation}` : ""}
                      {owner?.phone ? `, ${owner.phone}` : ""}
                    </p>
                    {l.review_note ? (
                      <p className="mt-2 rounded-md bg-secondary p-2 text-xs">
                        <span className="font-semibold">Review note:</span> {l.review_note}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={l.status}
                      onValueChange={(v) => setStatus.mutate({ id: l.id, status: v as ListingStatus })}
                    >
                      <SelectTrigger className="h-9 w-[170px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(STATUS_LABELS) as ListingStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/listings/$id/edit" params={{ id: l.id }}>
                        <Pencil className="size-4" /> Edit
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setOpenId(isOpen ? null : l.id);
                        setNote(l.review_note ?? "");
                      }}
                    >
                      {isOpen ? "Hide" : "Details"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label="Toggle featured"
                      onClick={() => toggleFeatured.mutate({ id: l.id, featured: !l.featured })}
                    >
                      <Star className={cn("size-4", l.featured && "fill-primary text-primary")} />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      aria-label="Delete listing"
                      disabled={removeListing.isPending}
                      onClick={() => {
                        if (window.confirm(`Delete "${l.title}" permanently?`)) {
                          removeListing.mutate(l.id);
                        }
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                {isOpen ? (
                  <ListingDetail
                    listing={l}
                    ownerName={ownerName}
                    ownerPhone={owner?.phone ?? null}
                    enquiries={rows}
                    note={note}
                    onNote={setNote}
                    busy={setStatus.isPending}
                    onAction={(status) =>
                      setStatus.mutate({
                        id: l.id,
                        status,
                        review_note: status === "changes_requested" ? note.trim() : null,
                      })
                    }
                  />
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ListingDetail({
  listing,
  ownerName,
  ownerPhone,
  enquiries,
  note,
  onNote,
  busy,
  onAction,
}: {
  listing: PropertyRow;
  ownerName: string | null;
  ownerPhone: string | null;
  enquiries: EnquiryRow[];
  note: string;
  onNote: (v: string) => void;
  busy: boolean;
  onAction: (status: ListingStatus) => void;
}) {
  const images = useQuery(propertyImagesQuery(listing.id));

  const features = [
    listing.staff_accommodation && "Staff accommodation",
    listing.parking && "Parking",
    listing.garden && "Garden",
    listing.annex && "Annex",
    listing.vacant_possession && "Vacant possession",
    listing.floorplan_available && "Floorplan available",
    listing.epc_available && "EPC available",
    listing.planning_docs_available && "Planning docs available",
  ].filter(Boolean) as string[];

  return (
    <div className="mt-5 space-y-6 border-t border-border pt-5">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <PropertyGallery
            images={images.data ?? []}
            title={listing.title}
            isLoading={images.isLoading}
          />
          {listing.summary ? <p className="mt-4 text-sm font-medium">{listing.summary}</p> : null}
          {listing.description ? (
            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
              {listing.description}
            </p>
          ) : null}
        </div>

        <div className="space-y-4 text-sm">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Row label="Property type" value={listing.property_type} />
            <Row label="Region" value={listing.region} />
            <Row label="County" value={listing.county} />
            <Row label="Local authority" value={listing.local_authority} />
            <Row
              label="Floor area"
              value={listing.floor_area_sqft ? `${listing.floor_area_sqft} sq ft` : null}
            />
            <Row label="Planning ref" value={listing.planning_reference} />
            <Row label="Submitted by" value={ownerName} />
            <Row label="Phone" value={ownerPhone} />
          </dl>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Features
            </p>
            <p className="mt-1">{features.length > 0 ? features.join(", ") : "None listed"}</p>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Note to advertiser (used when requesting changes)
            </label>
            <Textarea
              className="mt-1.5"
              rows={3}
              value={note}
              onChange={(e) => onNote(e.target.value)}
              placeholder="Tell them what needs updating before this can go live."
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" disabled={busy} onClick={() => onAction("published")}>
                Approve &amp; publish
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => onAction("changes_requested")}
              >
                Request changes
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => onAction("rejected")}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-display text-sm font-semibold">
          Enquiries on this listing ({enquiries.length})
        </h4>
        {enquiries.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No enquiries yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {enquiries.map((e) => (
              <li key={e.id} className="rounded-lg border border-border p-3 text-sm">
                <p className="font-semibold">
                  {e.name}
                  {e.organisation ? `, ${e.organisation}` : ""}
                  {e.role ? `, ${e.role}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  <a className="underline" href={`mailto:${e.email}`}>
                    {e.email}
                  </a>
                  {e.phone ? `, ${e.phone}` : ""}, prefers {e.preferred_contact},{" "}
                  {when(e.created_at)}, {e.status}
                </p>
                <p className="mt-2 whitespace-pre-line">{e.message}</p>
                <Link to="/messages" className="mt-2 inline-block text-xs font-semibold underline">
                  Open in messages
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value || "-"}</dd>
    </>
  );
}
