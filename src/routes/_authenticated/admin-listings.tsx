import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, ExternalLink, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PropertyGallery } from "@/components/site/property-gallery";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { c2StatusLabels, gbp, type PropertyRow } from "@/lib/properties";
import { propertyImagesQuery } from "@/lib/property-images";
import { cn } from "@/lib/utils";

type ListingStatus = Database["public"]["Enums"]["listing_status"];

const GROUPS: { status: ListingStatus; label: string; hint: string }[] = [
  { status: "pending", label: "Awaiting review", hint: "Submitted and waiting on you" },
  { status: "changes_requested", label: "Changes requested", hint: "Sent back to the advertiser" },
  { status: "published", label: "Live listings", hint: "Currently visible in search" },
  { status: "draft", label: "Drafts", hint: "Not yet submitted" },
  { status: "rejected", label: "Rejected", hint: "Declined listings" },
  { status: "paused", label: "Paused", hint: "Temporarily hidden" },
  { status: "archived", label: "Archived", hint: "Closed listings" },
];

export const Route = createFileRoute("/_authenticated/admin-listings")({
  head: () => ({
    meta: [
      { title: `Listing review — ${site.brand.name}` },
      { name: "description", content: "Approve, reject or request changes on submitted listings." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ListingReviewPage,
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

function ListingReviewPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");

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
          ? "Listing approved and published"
          : `Listing marked as ${vars.status.replace("_", " ")}`,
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



  if (isAdmin.isLoading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-muted-foreground">Loading…</div>;
  }

  if (!isAdmin.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You need admin access to review submitted listings.
        </p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const all = listings.data ?? [];
  const pendingCount = all.filter((l) => l.status === "pending").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="size-5 text-primary" />
            <h1 className="font-display text-2xl font-bold">Listing review</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {pendingCount === 0
              ? "Nothing is waiting for review right now."
              : `${pendingCount} listing${pendingCount === 1 ? "" : "s"} waiting for review.`}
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

      {listings.isLoading ? (
        <div className="panel mt-8 h-40 animate-pulse bg-secondary/60" />
      ) : all.length === 0 ? (
        <div className="panel mt-8 p-10 text-center text-sm text-muted-foreground">
          No submissions to review. Approved listings appear in{" "}
          <Link to="/properties" className="underline">
            the search
          </Link>
          .
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {GROUPS.map((group) => {
            const rows = all.filter((l) => l.status === group.status);
            if (rows.length === 0) return null;
            return (
              <section key={group.status}>
                <h2 className="font-display text-lg font-semibold">
                  {group.label}{" "}
                  <span className="text-sm font-normal text-muted-foreground">({rows.length})</span>
                </h2>
                <p className="text-xs text-muted-foreground">{group.hint}</p>

                <div className="mt-3 space-y-3">
                  {rows.map((l) => {
                    const owner = l.owner_id ? owners.data?.[l.owner_id] : null;
                    const ownerName =
                      owner?.full_name ??
                      [owner?.first_name, owner?.last_name].filter(Boolean).join(" ") ??
                      null;
                    const isOpen = openId === l.id;
                    return (
                      <article key={l.id} className="panel p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-base font-semibold">{l.title}</h3>
                              {l.featured ? (
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                  Featured
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {l.town}
                              {l.outward_postcode ? `, ${l.outward_postcode}` : ""} ·{" "}
                              {l.transaction === "lease" ? "To lease" : "For sale"} · {money(l)} ·{" "}
                              {c2StatusLabels[l.c2_status]}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {l.bedrooms} bed · {l.bathrooms} bath
                              {l.capacity ? ` · capacity ${l.capacity}` : ""} · submitted{" "}
                              {when(l.created_at)}
                            </p>
                            <p className="mt-1 text-xs">
                              <span className="text-muted-foreground">Listed by: </span>
                              <span className="font-medium">
                                {ownerName || (l.owner_id ? "Unnamed member" : "Demo listing")}
                              </span>
                              {owner?.email ? (
                                <>
                                  {" · "}
                                  <a className="underline" href={`mailto:${owner.email}`}>
                                    {owner.email}
                                  </a>
                                </>
                              ) : null}
                              {owner?.organisation ? ` · ${owner.organisation}` : ""}
                              {owner?.phone ? ` · ${owner.phone}` : ""}
                            </p>
                            {l.review_note ? (
                              <p className="mt-2 rounded-md bg-secondary p-2 text-xs">
                                <span className="font-semibold">Review note:</span> {l.review_note}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setOpenId(isOpen ? null : l.id);
                                setNote(l.review_note ?? "");
                              }}
                            >
                              {isOpen ? "Hide" : "Review"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                toggleFeatured.mutate({ id: l.id, featured: !l.featured })
                              }
                            >
                              <Star
                                className={cn("size-4", l.featured && "fill-primary text-primary")}
                              />
                            </Button>
                            {l.status === "published" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={setStatus.isPending}
                                onClick={() => setStatus.mutate({ id: l.id, status: "paused" })}
                              >
                                Unpublish
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                disabled={setStatus.isPending}
                                onClick={() => setStatus.mutate({ id: l.id, status: "published" })}
                              >
                                Approve &amp; publish
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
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
                          <ReviewDetail
                            listing={l}
                            ownerName={ownerName}
                            ownerPhone={owner?.phone ?? null}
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
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReviewDetail({
  listing,
  ownerName,
  ownerPhone,
  note,
  onNote,
  busy,
  onAction,
}: {
  listing: PropertyRow;
  ownerName: string | null;
  ownerPhone: string | null;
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
    <div className="mt-5 grid gap-6 border-t border-border pt-5 lg:grid-cols-[1.4fr_1fr]">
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
          <p className="mt-1">{features.length > 0 ? features.join(" · ") : "None listed"}</p>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Note to advertiser (used when requesting changes)
          </label>
          <Textarea
            rows={3}
            maxLength={1000}
            className="mt-1"
            placeholder="e.g. Please add interior photos and confirm the planning reference."
            value={note}
            onChange={(e) => onNote(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy} onClick={() => onAction("published")}>
            Approve &amp; publish
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busy || note.trim().length === 0}
            onClick={() => onAction("changes_requested")}
          >
            Request changes
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onAction("rejected")}>
            Reject
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onAction("archived")}>
            Archive
          </Button>
          {listing.status === "published" ? null : (
            <Button asChild size="sm" variant="ghost">
              <Link to="/properties/$id" params={{ id: listing.slug }} target="_blank">
                <ExternalLink className="size-4" /> Public page
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value ?? "—"}</dd>
    </div>
  );
}
