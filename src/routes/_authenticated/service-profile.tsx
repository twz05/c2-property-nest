import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { useMembership } from "@/hooks/use-membership";
import { UpgradeGate } from "@/components/site/upgrade-gate";
import { supabase } from "@/integrations/supabase/client";
import {
  directoryStatusLabels,
  serviceCategories,
  serviceCategoryLabels,
  slugify,
  type ProviderRow,
  type ServiceCategory,
} from "@/lib/directory";
import { ukRegions } from "@/lib/properties";

const title = `Your directory profile | ${site.brand.name}`;
const description =
  "Create and manage your professional services profile so operators, investors and landlords can find your firm.";

export const Route = createFileRoute("/_authenticated/service-profile")({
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
  component: ServiceProfilePage,
});

type FormState = {
  company_name: string;
  category: ServiceCategory;
  tagline: string;
  description: string;
  logo_url: string;
  website: string;
  phone: string;
  email: string;
  regions: string[];
  services: string;
};

const empty: FormState = {
  company_name: "",
  category: "other",
  tagline: "",
  description: "",
  logo_url: "",
  website: "",
  phone: "",
  email: "",
  regions: [],
  services: "",
};

function ServiceProfilePage() {
  const { user } = useAuth();
  const membership = useMembership();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(empty);

  const existing = useQuery({
    queryKey: ["my-service-provider", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_providers")
        .select("*")
        .eq("owner_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as ProviderRow | null) ?? null;
    },
  });

  useEffect(() => {
    const p = existing.data;
    if (!p) return;
    setForm({
      company_name: p.company_name,
      category: p.category,
      tagline: p.tagline ?? "",
      description: p.description ?? "",
      logo_url: p.logo_url ?? "",
      website: p.website ?? "",
      phone: p.phone ?? "",
      email: p.email ?? "",
      regions: p.regions,
      services: p.services.join(", "),
    });
  }, [existing.data]);

  const save = useMutation({
    mutationFn: async (submit: boolean) => {
      const payload = {
        company_name: form.company_name,
        category: form.category,
        tagline: form.tagline || null,
        description: form.description || null,
        logo_url: form.logo_url || null,
        website: form.website || null,
        phone: form.phone || null,
        email: form.email || null,
        regions: form.regions,
        services: form.services
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        status: (submit ? "pending" : "draft") as "pending" | "draft",
      };

      if (existing.data) {
        const { error } = await supabase
          .from("service_providers")
          .update(payload)
          .eq("id", existing.data.id);
        if (error) throw error;
      } else {
        const base = slugify(form.company_name) || "firm";
        const { error } = await supabase.from("service_providers").insert({
          ...payload,
          owner_id: user!.id,
          slug: `${base}-${Math.random().toString(36).slice(2, 6)}`,
        });
        if (error) throw error;
      }
    },
    onSuccess: (_d, submit) => {
      toast.success(submit ? "Profile submitted for review" : "Draft saved");
      void qc.invalidateQueries({ queryKey: ["my-service-provider"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleRegion = (region: string) =>
    setForm((f) => ({
      ...f,
      regions: f.regions.includes(region)
        ? f.regions.filter((r) => r !== region)
        : [...f.regions, region],
    }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="eyebrow text-primary">Professional services</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">Your directory profile</h1>
        {existing.data ? (
          <Badge variant="secondary">{directoryStatusLabels[existing.data.status]}</Badge>
        ) : null}
      </div>
      <p className="mt-3 text-muted-foreground">
        {description} Profiles are reviewed before they go live.{" "}
        <Link to="/pricing" className="underline">
          See directory pricing
        </Link>
        .
      </p>

      {membership.loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Checking your membership...</p>
      ) : !membership.canListServices ? (
        <div className="mt-8">
          <UpgradeGate
            title="Directory listing requires a professional membership"
            body={`Your ${membership.label} plan doesn't include a professional services profile. Upgrade to the Professional Directory membership to publish your firm to operators, investors and landlords.`}
            cta="See directory memberships"
          />
        </div>
      ) : (
      <form
        className="mt-8 space-y-5 border-t border-border pt-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(true);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="company">Company name</Label>
            <Input
              id="company"
              required
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm({ ...form, category: v as ServiceCategory })}
            >
              <SelectTrigger aria-label="Category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {serviceCategories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {serviceCategoryLabels[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tagline">Tagline</Label>
          <Input
            id="tagline"
            maxLength={120}
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Planning consultancy specialising in C2 change of use"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="about">About your firm</Label>
          <Textarea
            id="about"
            rows={6}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="services">Services offered (comma separated)</Label>
          <Input
            id="services"
            value={form.services}
            onChange={(e) => setForm({ ...form, services: e.target.value })}
            placeholder="Change of use, Appeals, Pre application advice"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Enquiry email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="logo">Logo image URL</Label>
          <Input
            id="logo"
            value={form.logo_url}
            onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            placeholder="https://"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Coverage areas</legend>
          <div className="flex flex-wrap gap-2">
            {ukRegions.map((r) => (
              <Button variant="outline" size="sm"
                key={r}
                type="button"
                onClick={() => toggleRegion(r)}
                aria-pressed={form.regions.includes(r)}
                className={
                  form.regions.includes(r)
                    ? "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                    : "rounded-md bg-secondary px-3 py-1.5 text-xs text-muted-foreground"
                }
              >
                {r}
              </Button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Submit for review"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={() => save.mutate(false)}
          >
            Save draft
          </Button>
          {existing.data?.status === "published" ? (
            <Button asChild variant="ghost">
              <Link to="/services/$slug" params={{ slug: existing.data.slug }}>
                View live profile
              </Link>
            </Button>
          ) : null}
        </div>
      </form>
      )}
    </div>
  );
}
