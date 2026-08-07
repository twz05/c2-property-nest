import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PropertyForm } from "@/components/site/property-form";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";

const title = `List your property for C2 lease or sale | ${site.brand.name}`;
const description =
  "Advertise your house, former care home or development to UK children's home operators and C2 investors. Add unlimited photos to your listing.";

export const Route = createFileRoute("/list-your-property")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ListPropertyPage,
});

function ListPropertyPage() {
  const navigate = useNavigate();

  const session = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });

  if (session.isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">Loading…</p>;
  }

  if (!session.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-display text-3xl font-bold">List your property</h1>
        <p className="mt-3 text-muted-foreground">
          You need a free {site.brand.name} account to submit a listing and upload photos.
        </p>
        <Button asChild className="mt-6 min-h-11">
          <Link to="/auth" search={{ next: "/list-your-property" }}>
            Sign in or create an account
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="eyebrow text-primary">Landlords · Investors · Agents</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">List your property</h1>
      <p className="mt-3 text-muted-foreground">
        Tell us about the property, add your photos, and we'll review it before it goes live.
      </p>

      <PropertyForm
        userId={session.data.id}
        onSaved={() => {
          void navigate({ to: "/dashboard" });
        }}
      />
    </div>
  );
}
