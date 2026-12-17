import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/site/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import type { Database } from "@/integrations/supabase/types";
import { notifyListingSubmitted } from "@/lib/notifications.functions";
import { c2StatusLabels, propertyTypes, type PropertyRow, ukRegions } from "@/lib/properties";
import { PROPERTY_IMAGE_BUCKET, propertyImagesQuery, uploadPropertyImages } from "@/lib/property-images";

type Transaction = Database["public"]["Enums"]["transaction_type"];
type C2Status = Database["public"]["Enums"]["c2_status"];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

export const booleanFields = [
  ["staff_accommodation", "Staff sleeping accommodation"],
  ["annex", "Annex / self-contained space"],
  ["parking", "Parking"],
  ["garden", "Garden"],
  ["vacant_possession", "Vacant possession"],
  ["floorplan_available", "Floorplan available"],
  ["epc_available", "EPC available"],
  ["planning_docs_available", "Planning documents available"],
] as const;

type FormState = {
  title: string;
  transaction: Transaction;
  c2_status: C2Status;
  property_type: string;
  town: string;
  outward_postcode: string;
  county: string;
  local_authority: string;
  region: string;
  price: string;
  rent_pcm: string;
  bedrooms: string;
  bathrooms: string;
  capacity: string;
  floor_area_sqft: string;
  planning_reference: string;
  summary: string;
  description: string;
};

const emptyForm: FormState = {
  title: "",
  transaction: "sale",
  c2_status: "c2_potential",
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
};

const str = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));

function fromRow(row: PropertyRow): FormState {
  return {
    title: row.title,
    transaction: row.transaction,
    c2_status: row.c2_status,
    property_type: row.property_type,
    town: row.town,
    outward_postcode: row.outward_postcode,
    county: str(row.county),
    local_authority: str(row.local_authority),
    region: row.region,
    price: str(row.price),
    rent_pcm: str(row.rent_pcm),
    bedrooms: str(row.bedrooms),
    bathrooms: str(row.bathrooms),
    capacity: str(row.capacity),
    floor_area_sqft: str(row.floor_area_sqft),
    planning_reference: str(row.planning_reference),
    summary: str(row.summary),
    description: str(row.description),
  };
}

interface Props {
  /** Existing listing when editing; omit to create a new one. */
  listing?: PropertyRow;
  userId: string;
  submitLabel?: string;
  /** Status applied to newly created listings. Draft is used when payment comes next. */
  createStatus?: "draft" | "pending";
  onSaved: (propertyId: string) => void;
}

export function PropertyForm({
  listing,
  userId,
  submitLabel,
  createStatus = "pending",
  onSaved,
}: Props) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(listing);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isDiscreet, setIsDiscreet] = useState<boolean>(
    Boolean((listing as (PropertyRow & { is_discreet?: boolean }) | undefined)?.is_discreet),
  );
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(listing ? fromRow(listing) : emptyForm);
  const [flags, setFlags] = useState<Record<string, boolean>>(
    listing
      ? Object.fromEntries(booleanFields.map(([key]) => [key, Boolean(listing[key])]))
      : {},
  );

  const set = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const existingImages = useQuery({
    ...propertyImagesQuery(listing?.id),
    enabled: Boolean(listing?.id),
  });

  const removeImage = useMutation({
    mutationFn: async (imageId: string) => {
      const { data, error } = await supabase
        .from("property_images")
        .select("storage_path")
        .eq("id", imageId)
        .maybeSingle();
      if (error) throw error;
      if (data?.storage_path) {
        await supabase.storage.from(PROPERTY_IMAGE_BUCKET).remove([data.storage_path]);
      }
      const { error: delError } = await supabase.from("property_images").delete().eq("id", imageId);
      if (delError) throw delError;
    },
    onSuccess: () => {
      toast.success("Photo removed");
      void queryClient.invalidateQueries({ queryKey: ["property-images", listing?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const save = useMutation({
    mutationFn: async () => {
      const cleanTitle = form.title.trim();
      if (cleanTitle.length < 5) throw new Error("Give the listing a descriptive title.");
      if (!form.town.trim() || !form.outward_postcode.trim())
        throw new Error("Town and postcode area are required.");

      const num = (v: string) => (v.trim() === "" ? null : Number(v));

      const payload = {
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
        ...booleanFields.reduce(
          (acc, [key]) => ({ ...acc, [key]: Boolean(flags[key]) }),
          {} as Record<string, boolean>,
        ),
        is_discreet: isDiscreet,
      };

      let propertyId = listing?.id ?? "";

      if (listing) {
        const { error } = await supabase.from("properties").update(payload).eq("id", listing.id);
        if (error) throw error;
      } else {
        const slug = `${slugify(cleanTitle)}-${slugify(form.town)}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        const { data, error } = await supabase
          .from("properties")
          .insert({ ...payload, slug, owner_id: userId, status: createStatus })
          .select("id")
          .single();
        if (error) throw error;
        propertyId = data.id;
        // Tell the C2 inbox a new listing needs verifying (never blocks the save).
        try {
          await notifyListingSubmitted({ data: { propertyId } });
        } catch (notifyError) {
          console.error("Listing notification failed", notifyError);
        }
      }

      if (files.length > 0) {
        await uploadPropertyImages({
          userId,
          propertyId,
          files,
          startIndex: existingImages.data?.length ?? 0,
          onProgress: (done, total) => setUploading(`Uploading photo ${done} of ${total}...`),
        });
      }
      setUploading(null);
      return propertyId;
    },
    onSuccess: (propertyId) => {
      toast.success(isEdit ? "Listing updated" : "Property saved", {
        description: isEdit
          ? undefined
          : createStatus === "draft"
            ? "Choose a listing package to send it for review."
            : "It's with us for review and will appear in your dashboard.",
      });
      setFiles([]);
      void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["properties"] });
      void queryClient.invalidateQueries({ queryKey: ["property-images", propertyId] });
      onSaved(propertyId);
    },
    onError: (error: Error) => {
      setUploading(null);
      toast.error(error.message);
    },
  });

  const canContinueStep1 =
    form.title.trim().length >= 5 &&
    form.town.trim().length > 0 &&
    form.outward_postcode.trim().length > 0;

  const steps = [
    { id: 1 as const, label: "1. Essentials" },
    { id: 2 as const, label: "2. Specs & Privacy" },
    { id: 3 as const, label: "3. Photos & Submit" },
  ];

  return (
    <form
      className="mt-8 space-y-6 border-t border-border pt-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (step < 3) {
          setStep((s) => (s + 1) as 1 | 2 | 3);
          return;
        }
        save.mutate();
      }}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Fast listing flow · under 2 minutes</span>
          <span>Step {step} of 3</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id === 1 || canContinueStep1) setStep(s.id);
              }}
              className={`rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition ${
                step === s.id
                  ? "border-primary bg-primary/10 text-primary"
                  : step > s.id
                    ? "border-primary/40 bg-secondary/60 text-foreground"
                    : "border-border bg-card text-muted-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {step === 1 ? (
        <section className="space-y-5">
          <h2 className="font-display text-lg font-semibold">The property</h2>
        <div>
          <Label htmlFor="title">Listing title (required)</Label>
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
              ["town", "Town", true],
              ["outward_postcode", "Postcode area (e.g. ST3)", true],
              ["county", "County", false],
              ["local_authority", "Local authority", false],
            ] as [keyof FormState, string, boolean][]
          ).map(([key, label, required]) => (
            <div key={key}>
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                required={required}
                maxLength={120}
                value={form[key]}
                onChange={(e) => set(key, e.target.value)}
                className="mt-1.5"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-2">
          <Button
            type="button"
            className="min-h-11"
            disabled={!canContinueStep1}
            onClick={() => setStep(2)}
          >
            Continue to specs &amp; privacy <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </section>
      ) : null}

      {step === 2 ? (
      <>
      <section className="space-y-5">
        <h2 className="font-display text-lg font-semibold">Price and accommodation</h2>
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
            ] as [keyof FormState, string][]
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
        <div className="rounded-lg border border-amber-500/40 bg-amber-50/60 p-4 dark:bg-amber-950/20">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <EyeOff className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <div>
                <Label htmlFor="discreet-mode" className="font-display text-sm font-semibold">
                  Discreet / Off-Market Mode
                </Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Blurs exterior photos and hides the exact postcode until an approved member signs
                  a 1-click digital NDA checkbox.
                </p>
              </div>
            </div>
            <Switch
              id="discreet-mode"
              checked={isDiscreet}
              onCheckedChange={setIsDiscreet}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="button" variant="outline" className="min-h-11" onClick={() => setStep(1)}>
            <ArrowLeft className="mr-1.5 size-4" /> Back
          </Button>
          <Button type="button" className="min-h-11" onClick={() => setStep(3)}>
            Continue to photos &amp; summary <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </section>
      </>
      ) : null}

      {step === 3 ? (
      <>
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Photos</h2>
        {isEdit && (existingImages.data?.length ?? 0) > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {existingImages.data?.map((img) => (
              <div key={img.id} className="relative overflow-hidden rounded-lg border border-border">
                <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute right-1 top-1 size-7"
                  aria-label="Remove photo"
                  disabled={removeImage.isPending}
                  onClick={() => removeImage.mutate(img.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        ) : null}
        <ImageUploader files={files} onChange={setFiles} disabled={save.isPending} />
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

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" className="min-h-11" onClick={() => setStep(2)}>
            <ArrowLeft className="mr-1.5 size-4" /> Back
          </Button>
          <Button type="submit" className="min-h-11 flex-1" disabled={save.isPending}>
            {uploading ??
              (save.isPending
                ? "Saving..."
                : (submitLabel ?? (isEdit ? "Save changes" : "Submit property for review")))}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{site.disclaimer}</p>
      </div>
      </>
      ) : null}
    </form>
  );
}
