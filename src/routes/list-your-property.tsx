import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/site/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import { c2StatusLabels, propertyTypes, ukRegions } from "@/lib/properties";
import { uploadPropertyImages } from "@/lib/property-images";
import type { Database } from "@/integrations/supabase/types";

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

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

type Transaction = Database["public"]["Enums"]["transaction_type"];
type C2Status = Database["public"]["Enums"]["c2_status"];

const booleanFields = [
  ["staff_accommodation", "Staff sleeping accommodation"],
  ["annex", "Annex / self-contained space"],
  ["parking", "Parking"],
  ["garden", "Garden"],
  ["vacant_possession", "Vacant possession"],
  ["floorplan_available", "Floorplan available"],
  ["epc_available", "EPC available"],
  ["planning_docs_available", "Planning documents available"],
] as const;

function ListPropertyPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);

  const session = useQuery({
    queryKey: ["session-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });

  const [form, setForm] = useState({
    title: "",
    transaction: "sale" as Transaction,
    c2_status: "c2_potential" as C2Status,
    property_type: "detached",
    town: "",
    outward_postcode: "",
    county: "",
    local_authority: "",
    region: "West Midlands",
    price: "",
    rent_pcm: "",
    bedrooms: "",
    bathrooms: "",
    capacity: "",
    floor_area_sqft: "",
    planning_reference: "",
    summary: "",
    description: "",
  });
  const [flags, setFlags] = useState<Record<string, boolean>>({});

  const set = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = useMutation({
    mutationFn: async () => {
      const user = session.data;
      if (!user) throw new Error("Please sign in first.");

      const cleanTitle = form.title.trim();
      if (cleanTitle.length < 5) throw new Error("Give the listing a descriptive title.");
      if (!form.town.trim() || !form.outward_postcode.trim())
        throw new Error("Town and postcode area are required.");

      const slug = `${slugify(cleanTitle)}-${slugify(form.town)}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;

      const num = (v: string) => (v.trim() === "" ? null : Number(v));

      const { data, error } = await supabase
        .from("properties")
        .insert({
          owner_id: user.id,
          slug,
          title: cleanTitle,
          transaction: form.transaction,
          c2_status: form.c2_status,
          property_type: form.property_type,
          town: form.town.trim(),
          outward_postcode: form.outward_postcode.trim().toUpperCase(),
          county: form.county.trim() || null,
          local_authority: form.local_authority.trim() || null,
          region: form.region,
          price: form.transaction === "sale" ? num(form.price) : null,
          rent_pcm: form.transaction === "lease" ? num(form.rent_pcm) : null,
          bedrooms: Number(form.bedrooms || 0),
          bathrooms: Number(form.bathrooms || 0),
          capacity: num(form.capacity),
          floor_area_sqft: num(form.floor_area_sqft),
          planning_reference: form.planning_reference.trim() || null,
          summary: form.summary.trim() || null,
          description: form.description.trim() || null,
          status: "pending",
          ...booleanFields.reduce(
            (acc, [key]) => ({ ...acc, [key]: Boolean(flags[key]) }),
            {} as Record<string, boolean>,
          ),
        })
        .select("id")
        .single();
      if (error) throw error;

      if (files.length > 0) {
        await uploadPropertyImages({
          userId: user.id,
          propertyId: data.id,
          files,
          onProgress: (done, total) => setUploading(`Uploading photo ${done} of ${total}…`),
        });
      }
      setUploading(null);
      return data.id;
    },
    onSuccess: () => {
      toast.success("Property submitted", {
        description: "It's with us for review and will appear in your dashboard.",
      });
      void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      void navigate({ to: "/dashboard" });
    },
    onError: (error: Error) => {
      setUploading(null);
      toast.error(error.message);
    },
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

      <form
        className="mt-10 space-y-8 rounded-xl border border-border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit.mutate();
        }}
      >
        <section className="space-y-5">
          <h2 className="font-display text-lg font-semibold">The property</h2>
          <div>
            <Label htmlFor="title">Listing title</Label>
            <Input
              id="title"
              required
              maxLength={120}
              placeholder="Six-bedroom detached home with C2 consent"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Offered as</Label>
              <Select
                value={form.transaction}
                onValueChange={(v) => set("transaction", v as Transaction)}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">For sale</SelectItem>
                  <SelectItem value="lease">To lease</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Planning status</Label>
              <Select value={form.c2_status} onValueChange={(v) => set("c2_status", v as C2Status)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(c2StatusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Property type</Label>
              <Select value={form.property_type} onValueChange={(v) => set("property_type", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Region</Label>
              <Select value={form.region} onValueChange={(v) => set("region", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ukRegions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(
              [
                ["town", "Town", "text", true],
                ["outward_postcode", "Postcode area (e.g. ST3)", "text", true],
                ["county", "County", "text", false],
                ["local_authority", "Local authority", "text", false],
              ] as [keyof typeof form, string, string, boolean][]
            ).map(([key, label, type, required]) => (
              <div key={key}>
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type={type}
                  required={required}
                  maxLength={120}
                  value={form[key]}
                  onChange={(e) => set(key, e.target.value)}
                  className="mt-1.5"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-lg font-semibold">Numbers</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {form.transaction === "sale" ? (
              <div>
                <Label htmlFor="price">Guide price (£)</Label>
                <Input
                  id="price"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value.replace(/[^0-9]/g, ""))}
                  className="mt-1.5"
                />
              </div>
            ) : (
              <div>
                <Label htmlFor="rent">Rent (£ pcm)</Label>
                <Input
                  id="rent"
                  inputMode="numeric"
                  value={form.rent_pcm}
                  onChange={(e) => set("rent_pcm", e.target.value.replace(/[^0-9]/g, ""))}
                  className="mt-1.5"
                />
              </div>
            )}
            {(
              [
                ["bedrooms", "Bedrooms"],
                ["bathrooms", "Bathrooms"],
                ["capacity", "Potential capacity (children)"],
                ["floor_area_sqft", "Floor area (sq ft)"],
              ] as [keyof typeof form, string][]
            ).map(([key, label]) => (
              <div key={key}>
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  inputMode="numeric"
                  value={form[key]}
                  onChange={(e) => set(key, e.target.value.replace(/[^0-9]/g, ""))}
                  className="mt-1.5"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Features</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {booleanFields.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(flags[key])}
                  onChange={(e) => setFlags((f) => ({ ...f, [key]: e.target.checked }))}
                />
                {label}
              </label>
            ))}
          </div>
          <div>
            <Label htmlFor="planning_reference">Planning reference (optional)</Label>
            <Input
              id="planning_reference"
              maxLength={80}
              value={form.planning_reference}
              onChange={(e) => set("planning_reference", e.target.value)}
              className="mt-1.5"
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Photos</h2>
          <ImageUploader files={files} onChange={setFiles} disabled={submit.isPending} />
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Description</h2>
          <div>
            <Label htmlFor="summary">Short summary</Label>
            <Input
              id="summary"
              maxLength={200}
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="description">Full description</Label>
            <Textarea
              id="description"
              rows={6}
              maxLength={4000}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="mt-1.5"
            />
          </div>
        </section>

        <div>
          <Button type="submit" className="min-h-11 w-full" disabled={submit.isPending}>
            {uploading ?? (submit.isPending ? "Submitting…" : "Submit property for review")}
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">{site.disclaimer}</p>
        </div>
      </form>
    </div>
  );
}
