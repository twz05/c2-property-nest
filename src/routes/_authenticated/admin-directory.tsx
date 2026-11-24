import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  advertPlacementLabels,
  directoryStatusLabels,
  serviceCategoryLabels,
  type AdvertPlacement,
  type AdvertRow,
  type DirectoryStatus,
  type ProviderRow,
} from "@/lib/directory";

const title = `Directory & advertising admin | ${site.brand.name}`;
const description = "Review professional profiles and manage paid advertising placements.";

export const Route = createFileRoute("/_authenticated/admin-directory")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AdminDirectoryPage,
});

function AdminDirectoryPage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const isAdmin = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user!.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
  });

  const providers = useQuery({
    queryKey: ["admin-providers"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_providers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ProviderRow[];
    },
  });

  const adverts = useQuery({
    queryKey: ["admin-adverts"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("adverts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as AdvertRow[];
    },
  });

  const updateProvider = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<ProviderRow> }) => {
      const { error } = await supabase.from("service_providers").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile updated");
      void qc.invalidateQueries({ queryKey: ["admin-providers"] });
      void qc.invalidateQueries({ queryKey: ["service-providers"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteProvider = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("service_providers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile deleted");
      void qc.invalidateQueries({ queryKey: ["admin-providers"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [advert, setAdvert] = useState({
    title: "",
    body: "",
    image_url: "",
    target_url: "",
    placement: "homepage" as AdvertPlacement,
    ends_at: "",
  });

  const createAdvert = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("adverts").insert({
        title: advert.title,
        body: advert.body || null,
        image_url: advert.image_url || null,
        target_url: advert.target_url,
        placement: advert.placement,
        active: true,
        starts_at: new Date().toISOString(),
        ends_at: advert.ends_at ? new Date(advert.ends_at).toISOString() : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Advert created");
      setAdvert({
        title: "",
        body: "",
        image_url: "",
        target_url: "",
        placement: "homepage",
        ends_at: "",
      });
      void qc.invalidateQueries({ queryKey: ["admin-adverts"] });
      void qc.invalidateQueries({ queryKey: ["adverts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateAdvert = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<AdvertRow> }) => {
      const { error } = await supabase.from("adverts").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-adverts"] });
      void qc.invalidateQueries({ queryKey: ["adverts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteAdvert = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("adverts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Advert deleted");
      void qc.invalidateQueries({ queryKey: ["admin-adverts"] });
      void qc.invalidateQueries({ queryKey: ["adverts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isAdmin.isLoading) {
    return <p className="mx-auto max-w-5xl px-4 py-20 text-muted-foreground">Checking access...</p>;
  }
  if (!isAdmin.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Admins only</h1>
        <p className="mt-3 text-muted-foreground">
          This area manages the professional directory and paid advertising.
        </p>
      </div>
    );
  }

  const statuses: DirectoryStatus[] = ["pending", "published", "draft", "rejected", "archived"];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow text-primary">Admin</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Directory & advertising</h1>

      <Tabs defaultValue="directory" className="mt-8">
        <TabsList>
          <TabsTrigger value="directory">Professional profiles</TabsTrigger>
          <TabsTrigger value="adverts">Adverts</TabsTrigger>
        </TabsList>

        <TabsContent value="directory" className="mt-6 space-y-4">
          {providers.data && providers.data.length > 0 ? (
            providers.data.map((p) => (
              <div key={p.id} className="rounded-md border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display font-bold">{p.company_name}</p>
                  <Badge variant="secondary">{directoryStatusLabels[p.status]}</Badge>
                  {p.featured ? <Badge>Featured</Badge> : null}
                  <span className="text-xs text-muted-foreground">
                    {serviceCategoryLabels[p.category]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {p.email ?? "No email"}, {p.phone ?? "No phone"}, /services/{p.slug}
                </p>
                {p.tagline ? <p className="mt-2 text-sm">{p.tagline}</p> : null}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Select
                    value={p.status}
                    onValueChange={(v) =>
                      updateProvider.mutate({ id: p.id, patch: { status: v as DirectoryStatus } })
                    }
                  >
                    <SelectTrigger className="w-48" aria-label="Status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s} value={s}>
                          {directoryStatusLabels[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateProvider.mutate({ id: p.id, patch: { featured: !p.featured } })
                    }
                  >
                    {p.featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteProvider.mutate(p.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No directory profiles yet.</p>
          )}
        </TabsContent>

        <TabsContent value="adverts" className="mt-6 space-y-6">
          <form
            className="space-y-4 rounded-md border border-border bg-card p-6"
            onSubmit={(e) => {
              e.preventDefault();
              createAdvert.mutate();
            }}
          >
            <h2 className="font-display text-lg font-bold">New advert</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ad-title">Title</Label>
                <Input
                  id="ad-title"
                  required
                  value={advert.title}
                  onChange={(e) => setAdvert({ ...advert, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-url">Target URL</Label>
                <Input
                  id="ad-url"
                  type="url"
                  required
                  value={advert.target_url}
                  onChange={(e) => setAdvert({ ...advert, target_url: e.target.value })}
                  placeholder="https://"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Placement</Label>
                <Select
                  value={advert.placement}
                  onValueChange={(v) =>
                    setAdvert({ ...advert, placement: v as AdvertPlacement })
                  }
                >
                  <SelectTrigger aria-label="Placement">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(advertPlacementLabels) as AdvertPlacement[]).map((p) => (
                      <SelectItem key={p} value={p}>
                        {advertPlacementLabels[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-end">Ends</Label>
                <Input
                  id="ad-end"
                  type="date"
                  value={advert.ends_at}
                  onChange={(e) => setAdvert({ ...advert, ends_at: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ad-image">Image URL</Label>
                <Input
                  id="ad-image"
                  value={advert.image_url}
                  onChange={(e) => setAdvert({ ...advert, image_url: e.target.value })}
                  placeholder="https://"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ad-body">Body</Label>
                <Textarea
                  id="ad-body"
                  rows={3}
                  value={advert.body}
                  onChange={(e) => setAdvert({ ...advert, body: e.target.value })}
                />
              </div>
            </div>
            <Button type="submit" disabled={createAdvert.isPending}>
              {createAdvert.isPending ? "Creating..." : "Create advert"}
            </Button>
          </form>

          {adverts.data && adverts.data.length > 0 ? (
            adverts.data.map((a) => (
              <div key={a.id} className="rounded-md border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display font-bold">{a.title}</p>
                  <Badge variant="secondary">{advertPlacementLabels[a.placement]}</Badge>
                  <Badge variant={a.active ? "default" : "outline"}>
                    {a.active ? "Active" : "Paused"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {a.impressions} impressions, {a.clicks} clicks
                  </span>
                </div>
                <p className="mt-2 truncate text-sm text-muted-foreground">{a.target_url}</p>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateAdvert.mutate({ id: a.id, patch: { active: !a.active } })}
                  >
                    {a.active ? "Pause" : "Activate"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteAdvert.mutate(a.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No adverts yet.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
