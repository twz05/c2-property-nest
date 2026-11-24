import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PropertyForm } from "@/components/site/property-form";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import type { PropertyRow } from "@/lib/properties";

export const Route = createFileRoute("/_authenticated/listings/$id/edit")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Edit listing | ${site.brand.name}` },
      { name: "description", content: "Update the details and photos of a property listing." },
      { property: "og:title", content: `Edit listing | ${site.brand.name}` },
      { property: "og:description", content: "Update the details and photos of a property listing." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditListingPage,
});

function EditListingPage() {
  const { id } = Route.useParams();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();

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

  const listing = useQuery({
    queryKey: ["listing-edit", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return (data ?? null) as PropertyRow | null;
    },
  });

  if (listing.isLoading || isAdmin.isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">Loading...</p>;
  }

  const row = listing.data;
  const canEdit = Boolean(row && (isAdmin.data || row.owner_id === user.id));

  if (!row || !canEdit) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Listing not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been removed, or you don't have permission to edit it.
        </p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-primary">Edit listing</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{row.title}</h1>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to={isAdmin.data ? "/admin-listings" : "/dashboard"}>Back</Link>
        </Button>
      </div>

      <PropertyForm
        listing={row}
        userId={row.owner_id ?? user.id}
        onSaved={() => {
          void navigate({ to: isAdmin.data ? "/admin-listings" : "/dashboard" });
        }}
      />
    </div>
  );
}
