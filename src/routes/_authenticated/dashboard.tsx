import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  CreditCard,
  Heart,
  Inbox,
  LogOut,
  MessageSquare,
  Plus,
  ClipboardCheck,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/site/empty-state";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { useMembership } from "@/hooks/use-membership";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";
import {
  availabilityLabels,
  buildAvailabilityTransition,
  formatLastConfirmed,
  getAvailabilityStatus,
  type AvailabilityAction,
} from "@/lib/availability";
import { foundingStatusQuery } from "@/lib/founding";
import { priceLabel } from "@/lib/properties";
import { createPortalSession } from "@/utils/payments.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Dashboard | ${site.brand.name}` },
      { name: "description", content: "Manage your listings, favourites and enquiries." },
      { property: "og:title", content: `Dashboard | ${site.brand.name}` },
      { property: "og:description", content: "Manage your listings, favourites and enquiries." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const updateAvailability = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: AvailabilityAction }) => {
      const patch = buildAvailabilityTransition(action, "owner_dashboard");
      const { error } = await supabase.from("properties").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      const labels: Record<AvailabilityAction, string> = {
        confirm_available: "Availability confirmed — listing is active in search.",
        mark_under_offer: "Listing marked under offer.",
        mark_let_or_sold: "Listing marked let / sold and removed from active search.",
        flag_unconfirmed: "Listing marked unconfirmed.",
        withdraw: "Listing withdrawn from active search (record & enquiries retained).",
      };
      toast.success(labels[vars.action]);
      void queryClient.invalidateQueries({ queryKey: ["my-listings", user.id] });
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const founding = useQuery(foundingStatusQuery());

  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const membership = useMembership();

  const listings = useQuery({
    queryKey: ["my-listings", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const favourites = useQuery({
    queryKey: ["favourites", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favourites")
        .select("property_id, properties(*)")
        .eq("user_id", user.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  const enquiries = useQuery({
    queryKey: ["enquiries", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  };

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

  const unread = useQuery({
    queryKey: ["unread-messages", user.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .is("read_at", null)
        .neq("sender_id", user.id);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const pendingReview = useQuery({
    queryKey: ["pending-review-count"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const subscription = useQuery({
    queryKey: ["my-subscription", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("environment", getStripeEnvironment())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const payments = useQuery({
    queryKey: ["my-listing-payments", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listing_payments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const portal = useMutation({
    mutationFn: async () => {
      const result = await createPortalSession({
        data: { returnUrl: `${window.location.origin}/dashboard`, environment: getStripeEnvironment() },
      });
      if ("error" in result) throw new Error(result.error);
      window.open(result.url, "_blank");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const accountType = profile.data?.account_type ?? "operator";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Welcome{profile.data?.full_name ? `, ${profile.data.full_name}` : ""}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-semibold capitalize">
              {accountType}
            </span>
            <span className="inline-flex items-center gap-1 text-xs">
              <ShieldCheck className="size-3.5" />
              {profile.data?.verified ? "Verified account" : "Verification pending"}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin.data ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin-listings">
                <ClipboardCheck className="size-4" /> Listings admin
                {pendingReview.data ? (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    {pendingReview.data}
                  </span>
                ) : null}
              </Link>
            </Button>
          ) : null}
          {isAdmin.data ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin">
                <ShieldCheck className="size-4" /> Member admin
              </Link>
            </Button>
          ) : null}
          {isAdmin.data ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin-directory">
                <ShieldCheck className="size-4" /> Directory & ads
              </Link>
            </Button>
          ) : null}
          {isAdmin.data ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin-growth">
                <ShieldCheck className="size-4" /> Audience & growth
              </Link>
            </Button>
          ) : null}
          <Button asChild size="sm" variant="outline">
            <Link to="/deal-calculator">Deal calculator</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/service-profile">Directory profile</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/messages">
              <MessageSquare className="size-4" /> Messages
              {unread.data ? (
                <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  {unread.data}
                </span>
              ) : null}
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/list-your-property">
              <Plus className="size-4" /> Add property
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-0 border-y border-border lg:grid-cols-4">
        <Kpi icon={Building2} label="My listings" value={listings.data?.length ?? 0} />
        <Kpi icon={Inbox} label="Enquiries" value={enquiries.data?.length ?? 0} />
        <Kpi icon={MessageSquare} label="Unread messages" value={unread.data ?? 0} />
        <Kpi icon={Heart} label="Favourites" value={favourites.data?.length ?? 0} />
      </div>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold">My listings</h2>
        <div className="mt-4">
          {listings.isLoading ? (
            <div className="panel h-32 animate-pulse bg-secondary/60" />
          ) : listings.data && listings.data.length > 0 ? (
            <ul className="space-y-3">
              {listings.data.map((p) => (
                <li key={p.id} className="panel p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex-1">
                      <span className="block text-sm font-semibold">{p.title}</span>
                      <span className="block text-xs text-muted-foreground">
                        {p.town}, {p.outward_postcode}, {priceLabel(p)}
                      </span>
                    </span>
                    <span className="rounded-md border border-border bg-secondary px-2 py-1 text-xs font-semibold capitalize">
                      {p.status === "pending" ? "Awaiting review" : p.status.replaceAll("_", " ")}
                    </span>
                    {p.status === "draft" ? (
                      <Button asChild size="sm">
                        <Link to="/list-your-property" search={{ draft: p.id }}>
                          Finish &amp; publish
                        </Link>
                      </Button>
                    ) : null}
                    <Button asChild size="sm" variant="outline">
                      <Link to="/listings/$id/edit" params={{ id: p.id }}>
                        Edit
                      </Link>
                    </Button>

                  </div>

                  {p.review_note ? (
                    <p className="mt-3 rounded-md bg-secondary p-2 text-xs">
                      <span className="font-semibold">From the review team:</span> {p.review_note}
                    </p>
                  ) : null}

                  {p.status === "published" ? (
                    <div className="mt-3 border-t border-border pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold">
                          Availability: {availabilityLabels[getAvailabilityStatus(p)]}
                        </span>
                        <span className="text-muted-foreground">{formatLastConfirmed(p)}</span>
                      </div>
                      {p.availability_flag_reason ? (
                        <p className="mt-2 rounded-md border border-amber-500/40 bg-amber-50/70 p-2 text-xs text-amber-900 dark:bg-amber-950/20 dark:text-amber-300">
                          <span className="font-semibold">Review requested:</span>{" "}
                          {p.availability_flag_reason}
                        </p>
                      ) : null}
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={updateAvailability.isPending}
                          onClick={() =>
                            updateAvailability.mutate({ id: p.id, action: "confirm_available" })
                          }
                        >
                          Confirm available
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={updateAvailability.isPending}
                          onClick={() =>
                            updateAvailability.mutate({ id: p.id, action: "mark_under_offer" })
                          }
                        >
                          Under offer
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={updateAvailability.isPending}
                          onClick={() =>
                            updateAvailability.mutate({ id: p.id, action: "mark_let_or_sold" })
                          }
                        >
                          Let / Sold
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={updateAvailability.isPending}
                          onClick={() =>
                            updateAvailability.mutate({ id: p.id, action: "withdraw" })
                          }
                        >
                          Withdraw
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nothing added at the moment"
              body="You haven't submitted a property yet. Listings are reviewed before they go live."
              action={
                <Button asChild>
                  <Link to="/list-your-property">Add your first property</Link>
                </Button>
              }
            />
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Enquiries</h2>
          <Button asChild variant="outline" size="sm">
            <Link to="/messages">Open messages</Link>
          </Button>
        </div>
        <div className="mt-4">
          {enquiries.data && enquiries.data.length > 0 ? (
            <ul className="space-y-3">
              {enquiries.data.map((e) => (
                <li key={e.id} className="panel p-4">
                  <p className="text-sm font-semibold">{e.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{e.message}</p>
                  <Link to="/messages" className="mt-2 inline-block text-xs font-semibold underline">
                    Reply in messages
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nothing added at the moment"
              body="Enquiries you send, and enquiries received on your listings, will appear here."
            />
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <UserCog className="size-4" /> Membership & billing
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You're on the <span className="font-semibold">{membership.label}</span> plan
          {subscription.data?.current_period_end
            ? `, renews ${new Date(subscription.data.current_period_end).toLocaleDateString("en-GB")}`
            : ""}
          .
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Listing allowance:{" "}
          <span className="font-semibold">
            {membership.listingLimit === null
              ? "Unlimited listings"
              : founding.data?.open
                ? `Free while our founding offer lasts: ${founding.data.remaining} of ${founding.data.limit} free listings left site-wide`
                : "£20 per listing, or £89.99 a month for unlimited listings"}
          </span>
          {membership.canViewFullDetails
            ? " Full listing detail and direct contact unlocked."
            : " Upgrade to Connect to unlock full listing detail and direct contact."}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/pricing">View packages</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/pricing">
              {subscription.data ? "Change membership" : "Upgrade membership"}
            </Link>
          </Button>
          {subscription.data ? (
            <Button
              variant="outline"
              size="sm"
              disabled={portal.isPending}
              onClick={() => portal.mutate()}
            >
              <CreditCard className="size-4" /> Manage billing
            </Button>
          ) : null}
        </div>

        {payments.data && payments.data.length > 0 ? (
          <ul className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card text-sm">
            {payments.data.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span className="capitalize">{p.package} listing package</span>
                <span className="text-muted-foreground">
                  £{(p.amount / 100).toFixed(2)}, {p.status},{" "}
                  {new Date(p.created_at).toLocaleDateString("en-GB")}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: number;
}) {
  return (
    <div className="border-r border-border px-4 py-5 last:border-r-0">
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-4" /> {label}
      </p>
      <p className="mt-2 font-display text-2xl font-bold">{value}</p>
    </div>
  );
}
