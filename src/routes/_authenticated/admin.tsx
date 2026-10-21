import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";

type Member = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  organisation: string | null;
  phone: string | null;
  account_type: string;
  membership: string;
  membership_expires_at: string | null;
  verified: boolean;
  admin_notes: string | null;
  is_admin: boolean;
  last_sign_in_at: string | null;
  created_at: string;
};

/**
 * Current live plans. Anything an admin sets here is granted free of charge —
 * "Complimentary" entries are the same access with no payment attached.
 */
const MEMBERSHIPS: { value: string; label: string }[] = [
  { value: "free", label: "Free — browse only, no listings" },
  { value: "connect", label: "Connect — £29/mo (free when set here)" },
  { value: "pro_insights", label: "Pro Insights — £49/mo (free when set here)" },
  { value: "seller_unlimited", label: "Unlimited Listings — £89.99/mo (free when set here)" },
  {
    value: "professional_directory",
    label: "Professional Directory — £49/mo (free when set here)",
  },
  { value: "complimentary", label: "Complimentary — full access, unlimited listings" },
];

const MEMBERSHIP_LABELS: Record<string, string> = {
  free: "Free",
  starter: "Starter (legacy)",
  connect: "Connect",
  professional: "Professional (legacy)",
  pro_insights: "Pro Insights",
  seller_professional: "Seller Professional (legacy)",
  seller_unlimited: "Unlimited Listings",
  professional_directory: "Professional Directory",
  complimentary: "Complimentary",
};

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Member admin — ${site.brand.name}` },
      { name: "description", content: "Manage member accounts, memberships and admin access." },
      { property: "og:title", content: `Member admin — ${site.brand.name}` },
      { property: "og:description", content: "Manage member accounts, memberships and admin access." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();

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

  const members = useQuery({
    queryKey: ["admin-members"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_members");
      if (error) throw error;
      return (data ?? []) as Member[];
    },
  });

  const updateMembership = useMutation({
    mutationFn: async ({ id, membership }: { id: string; membership: string }) => {
      const { data, error } = await supabase
        .from("profiles")
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .update({ membership, membership_expires_at: null } as any)
        .eq("id", id)
        .select("id, membership")
        .maybeSingle();
      if (error) throw error;
      // A silent no-op (no row returned) means the change did not persist.
      if (!data || data.membership !== membership) {
        throw new Error("Membership did not save — the change was rejected.");
      }
      return data;
    },
    onSuccess: () => {
      toast.success("Membership updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      void queryClient.invalidateQueries({ queryKey: ["membership"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const toggleAdmin = useMutation({
    mutationFn: async ({ id, makeAdmin }: { id: string; makeAdmin: boolean }) => {
      if (makeAdmin) {
        const { error } = await supabase.from("user_roles").insert({ user_id: id, role: "admin" });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", id)
          .eq("role", "admin");
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Admin access updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isAdmin.isLoading) {
    return <p className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted-foreground">Loading…</p>;
  }

  if (!isAdmin.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-display text-2xl font-bold">Admin only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This area is restricted to {site.brand.name} administrators.
        </p>
        <Button asChild className="mt-6 min-h-11">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const rows = members.data ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">Member admin</h1>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/admin-listings">
            <ClipboardCheck className="size-4" /> Listing review
          </Link>
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {rows.length} registered {rows.length === 1 ? "account" : "accounts"}. Grant complimentary
        memberships or admin access here.
      </p>

      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3">First name</th>
              <th className="p-3">Last name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Type</th>
              <th className="p-3">Membership</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Admin</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-border/60 last:border-0 align-top">
                <td className="p-3 font-semibold">{m.first_name ?? "—"}</td>
                <td className="p-3 font-semibold">{m.last_name ?? "—"}</td>
                <td className="p-3">
                  <p>{m.email}</p>
                  {m.organisation ? (
                    <p className="text-xs text-muted-foreground">{m.organisation}</p>
                  ) : null}
                </td>
                <td className="p-3 capitalize">{m.account_type}</td>
                <td className="p-3">
                  <Select
                    value={m.membership}
                    onValueChange={(v) => updateMembership.mutate({ id: m.id, membership: v })}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MEMBERSHIPS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                      {MEMBERSHIPS.every((p) => p.value !== m.membership) ? (
                        <SelectItem value={m.membership}>
                          {MEMBERSHIP_LABELS[m.membership] ?? m.membership}
                        </SelectItem>
                      ) : null}
                    </SelectContent>
                  </Select>
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(m.created_at).toLocaleDateString("en-GB")}
                </td>
                <td className="p-3">
                  <Button
                    size="sm"
                    variant={m.is_admin ? "default" : "outline"}
                    disabled={m.id === user.id}
                    onClick={() =>
                      toggleAdmin.mutate({ id: m.id, makeAdmin: !m.is_admin })
                    }
                  >
                    {m.is_admin ? "Admin" : "Make admin"}
                  </Button>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  No members registered yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <SearchNote />
    </div>
  );
}

function SearchNote() {
  return (
    <p className="mt-4 text-xs text-muted-foreground">
      Login credentials (passwords, Google sign-in) are stored securely by the authentication
      service and are never visible here — only account details and membership settings.
    </p>
  );
}
