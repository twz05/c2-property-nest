import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { EmptyState } from "@/components/site/empty-state";
import { ListingCard } from "@/components/site/listing-card";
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
import { site } from "@/config/site";
import {
  c2StatusLabels,
  propertiesQuery,
  propertyTypes,
  ukRegions,
  type C2Status,
  type PropertyFilters,
  type TransactionType,
} from "@/lib/properties";

const title = `Search C2 properties for sale and to lease — ${site.brand.name}`;
const description =
  "Filter C2-approved and C2-potential children's home properties across the UK by location, transaction, status, bedrooms and budget.";

type Search = {
  q?: string;
  transaction?: TransactionType;
  status?: C2Status;
  region?: string;
  propertyType?: string;
  beds?: number;
  maxPrice?: number;
  maxRent?: number;
  sort?: PropertyFilters["sort"];
};

export const Route = createFileRoute("/properties/")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search.q === "string" ? search.q : undefined,
    transaction:
      search.transaction === "sale" || search.transaction === "lease"
        ? search.transaction
        : undefined,
    status:
      typeof search.status === "string" && search.status in c2StatusLabels
        ? (search.status as C2Status)
        : undefined,
    region: typeof search.region === "string" ? search.region : undefined,
    propertyType: typeof search.propertyType === "string" ? search.propertyType : undefined,
    beds: Number(search.beds) > 0 ? Number(search.beds) : undefined,
    maxPrice: Number(search.maxPrice) > 0 ? Number(search.maxPrice) : undefined,
    maxRent: Number(search.maxRent) > 0 ? Number(search.maxRent) : undefined,
    sort:
      search.sort === "price_asc" ||
      search.sort === "price_desc" ||
      search.sort === "featured" ||
      search.sort === "newest"
        ? search.sort
        : undefined,
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PropertiesPage,
});

function PropertiesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/properties" });
  const { data, isLoading, isError, refetch } = useQuery(propertiesQuery(search));

  const set = (patch: Partial<Search>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }) as never });

  const activeChips = Object.entries(search).filter(([, v]) => v !== undefined && v !== "");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <header>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">C2 property search</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every listing shows the advertiser's declared C2 status. Publication does not confirm
          planning permission or registration suitability.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="panel h-fit p-5">
          <p className="flex items-center gap-2 font-display text-sm font-semibold">
            <SlidersHorizontal className="size-4" /> Filters
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="q">Keyword or postcode</Label>
              <Input
                id="q"
                defaultValue={search.q ?? ""}
                onBlur={(e) => set({ q: e.target.value || undefined })}
                placeholder="Coventry, CV2, local authority"
                className="mt-1.5"
              />
            </div>

            <Field
              label="Transaction"
              value={search.transaction ?? "any"}
              onChange={(v) => set({ transaction: v === "any" ? undefined : (v as TransactionType) })}
              options={[
                ["any", "Buy or lease"],
                ["sale", "For sale"],
                ["lease", "To lease"],
              ]}
            />
            <Field
              label="C2 status"
              value={search.status ?? "any"}
              onChange={(v) => set({ status: v === "any" ? undefined : (v as C2Status) })}
              options={[
                ["any", "Any status"],
                ...Object.entries(c2StatusLabels).map(([v, l]) => [v, l] as [string, string]),
              ]}
            />
            <Field
              label="Property type"
              value={search.propertyType ?? "any"}
              onChange={(v) => set({ propertyType: v === "any" ? undefined : v })}
              options={[
                ["any", "Any type"],
                ...propertyTypes.map((t) => [t, t] as [string, string]),
              ]}
            />
            <Field
              label="Region"
              value={search.region ?? "any"}
              onChange={(v) => set({ region: v === "any" ? undefined : v })}
              options={[["any", "All regions"], ...ukRegions.map((r) => [r, r] as [string, string])]}
            />
            <Field
              label="Minimum bedrooms"
              value={search.beds ? String(search.beds) : "any"}
              onChange={(v) => set({ beds: v === "any" ? undefined : Number(v) })}
              options={[
                ["any", "Any"],
                ...[2, 3, 4, 5, 6, 7].map((n) => [String(n), `${n}+`] as [string, string]),
              ]}
            />
            <div>
              <Label htmlFor="maxPrice">Max price (£)</Label>
              <Input
                id="maxPrice"
                type="number"
                inputMode="numeric"
                defaultValue={search.maxPrice ?? ""}
                onBlur={(e) => set({ maxPrice: Number(e.target.value) || undefined })}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="maxRent">Max rent (£ pcm)</Label>
              <Input
                id="maxRent"
                type="number"
                inputMode="numeric"
                defaultValue={search.maxRent ?? ""}
                onBlur={(e) => set({ maxRent: Number(e.target.value) || undefined })}
                className="mt-1.5"
              />
            </div>
          </div>
        </aside>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Searching…" : `${data?.length ?? 0} properties`}
            </p>
            <div className="w-48">
              <Field
                label="Sort"
                value={search.sort ?? "newest"}
                onChange={(v) => set({ sort: v as Search["sort"] })}
                options={[
                  ["newest", "Newest first"],
                  ["price_asc", "Price: low to high"],
                  ["price_desc", "Price: high to low"],
                  ["featured", "Featured first"],
                ]}
              />
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeChips.map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => set({ [k]: undefined } as Partial<Search>)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium"
                >
                  {String(v)} <X className="size-3" />
                </button>
              ))}
              <Button variant="ghost" size="sm" onClick={() => navigate({ search: {} as never })}>
                Clear all
              </Button>
            </div>
          ) : null}

          <div className="mt-6">
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="panel h-80 animate-pulse bg-secondary/60" />
                ))}
              </div>
            ) : isError ? (
              <EmptyState
                title="We couldn't load properties"
                body="Something went wrong fetching the marketplace. Please try again."
                action={<Button onClick={() => refetch()}>Try again</Button>}
              />
            ) : data && data.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.map((p) => (
                  <ListingCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing added at the moment"
                body="No published properties match this search yet. Adjust your filters, or be the first to advertise."
                action={
                  <Button asChild>
                    <Link to="/list-your-property">List a property</Link>
                  </Button>
                }
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="mt-1.5 w-full capitalize">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, l]) => (
            <SelectItem key={v} value={v} className="capitalize">
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
