import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Building2, Search } from "lucide-react";
import { useState } from "react";
import { AdvertSlot } from "@/components/site/advert-slot";
import { EmptyState } from "@/components/site/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { site } from "@/config/site";
import {
  providersQuery,
  serviceCategories,
  serviceCategoryLabels,
  type ServiceCategory,
} from "@/lib/directory";
import { ukRegions } from "@/lib/properties";

const title = `Professional services | ${site.brand.name}`;
const description =
  "Find specialist solicitors, planning consultants, architects, surveyors, brokers and compliance advisers who work with UK children's home and supported-living property.";

export const Route = createFileRoute("/services/")({
  staticData: { sitemap: true },
  validateSearch: (raw: Record<string, unknown>): { category?: ServiceCategory | undefined } => {
    const cat = raw["category"];
    return {
      category:
        typeof cat === "string" && cat in serviceCategoryLabels
          ? (cat as ServiceCategory)
          : undefined,
    };
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DirectoryPage,
});

function DirectoryPage() {
  const search = Route.useSearch();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<ServiceCategory | "all">(search.category ?? "all");
  const [region, setRegion] = useState<string>("all");

  const providers = useQuery(
    providersQuery({
      q: q || undefined,
      category: category === "all" ? undefined : category,
      region: region === "all" ? undefined : region,
    }),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="eyebrow text-primary">Professional services</p>
      <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold sm:text-4xl">
        Professional services directory
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/service-profile">List your firm</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/pricing">See directory pricing</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-3 border-y border-border py-4 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search firms and services"
            className="pl-9"
            aria-label="Search the directory"
          />
        </div>
        <Select value={category} onValueChange={(v) => setCategory(v as ServiceCategory | "all")}>
          <SelectTrigger className="sm:w-56" aria-label="Category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {serviceCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {serviceCategoryLabels[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="sm:w-48" aria-label="Coverage area">
            <SelectValue placeholder="Coverage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All of the UK</SelectItem>
            {ukRegions.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <AdvertSlot placement="directory" className="mt-8 px-0" />

      <div className="mt-8">
        {providers.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading directory...</p>
        ) : providers.data && providers.data.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {providers.data.map((p) => (
              <Link
                key={p.id}
                to="/services/$slug"
                params={{ slug: p.slug }}
                className="group rounded-md border border-border bg-card p-5 transition-colors hover:border-primary"
              >
                <div className="flex items-start gap-3">
                  {p.logo_url ? (
                    <img
                      src={p.logo_url}
                      alt={`${p.company_name} logo`}
                      loading="lazy"
                      className="size-12 rounded-lg object-contain"
                    />
                  ) : (
                    <span className="flex size-12 items-center justify-center rounded-lg bg-secondary">
                      <Building2 className="size-5 text-muted-foreground" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display font-semibold group-hover:text-primary">
                      {p.company_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {serviceCategoryLabels[p.category]}
                    </p>
                  </div>
                  <div className="ml-auto flex shrink-0 flex-wrap items-center gap-1.5">
                    {p.is_founding_partner ? (
                      <Badge className="gap-1 bg-amber-600 text-white hover:bg-amber-700">
                        <Award className="size-3" /> Founding Partner
                      </Badge>
                    ) : null}
                    {p.featured ? <Badge variant="secondary">Featured</Badge> : null}
                  </div>
                </div>
                {p.tagline ? (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{p.tagline}</p>
                ) : null}
                {p.regions.length > 0 ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Covers: {p.regions.slice(0, 3).join(", ")}
                    {p.regions.length > 3 ? " +more" : ""}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No published firms at present"
            body="The directory is open for applications. If you advise on C2 property, add your firm and be among the first listed."
          />
        )}
      </div>
    </div>
  );
}
