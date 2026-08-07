import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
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
import { listings, planningStatuses, regions } from "@/data/listings";

const title = "Search C2 children's home properties for sale and lease | C2 Property Exchange";
const description =
  "Browse C2 approved, C2 potential and former care home properties across the UK. Filter by planning status, region, child capacity, purchase price and monthly rent.";

type Search = { tenure?: string | undefined };

export const Route = createFileRoute("/properties/")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    tenure: typeof search['tenure'] === "string" ? (search['tenure'] as string) : undefined,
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

const ANY = "any";

function PropertiesPage() {
  const { tenure: tenureParam } = Route.useSearch();
  const [tenure, setTenure] = useState(tenureParam ?? ANY);
  const [planning, setPlanning] = useState(ANY);
  const [region, setRegion] = useState(ANY);
  const [capacity, setCapacity] = useState(ANY);
  const [maxPrice, setMaxPrice] = useState("");
  const [maxRent, setMaxRent] = useState("");

  const results = useMemo(() => {
    return listings.filter((l) => {
      if (tenure !== ANY && l.tenure !== tenure && l.tenure !== "Sale or lease") return false;
      if (planning !== ANY && l.planning !== planning) return false;
      if (region !== ANY && l.region !== region) return false;
      if (capacity !== ANY && l.capacity < Number(capacity)) return false;
      if (maxPrice && (!l.price || l.price > Number(maxPrice))) return false;
      if (maxRent && (!l.rentPcm || l.rentPcm > Number(maxRent))) return false;
      return true;
    });
  }, [tenure, planning, region, capacity, maxPrice, maxRent]);

  const reset = () => {
    setTenure(ANY);
    setPlanning(ANY);
    setRegion(ANY);
    setCapacity(ANY);
    setMaxPrice("");
    setMaxRent("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow text-primary">The exchange</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">C2 property search</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Every listing states its planning position, approved or indicative child capacity, and
        whether it is offered for sale, to lease, or either. Full addresses are released on enquiry.
      </p>

      <div className="mt-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Sale or lease">
          <Select value={tenure} onValueChange={setTenure}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any</SelectItem>
              <SelectItem value="For sale">For sale</SelectItem>
              <SelectItem value="To lease">To lease</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        <Field label="Planning status">
          <Select value={planning} onValueChange={setPlanning}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any status</SelectItem>
              {planningStatuses.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Region">
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>All UK</SelectItem>
              {regions.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Minimum capacity">
          <Select value={capacity} onValueChange={setCapacity}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any capacity</SelectItem>
              {["1", "2", "3", "4"].map((c) => (
                <SelectItem key={c} value={c}>
                  {c}+ children
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Max purchase price (£)">
          <Input
            inputMode="numeric"
            placeholder="300000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </Field>

        <Field label="Max rent (£ pcm)">
          <Input
            inputMode="numeric"
            placeholder="5000"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Showing <strong className="text-foreground">{results.length}</strong> of {listings.length}{" "}
          listings
        </p>
        <Button variant="ghost" size="sm" onClick={reset}>
          Clear filters
        </Button>
      </div>

      {results.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
          <p className="font-semibold">No listings match those filters</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Register a requirement and we'll alert you when matching stock is listed.
          </p>
          <Button asChild className="mt-5">
            <Link to="/operators">Set up alerts</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
