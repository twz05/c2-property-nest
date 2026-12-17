import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type ProviderRow = Database["public"]["Tables"]["service_providers"]["Row"];
export type AdvertRow = Database["public"]["Tables"]["adverts"]["Row"];
export type ServiceCategory = Database["public"]["Enums"]["service_category"];
export type AdvertPlacement = Database["public"]["Enums"]["advert_placement"];
export type DirectoryStatus = Database["public"]["Enums"]["directory_status"];

export const serviceCategoryLabels: Record<ServiceCategory, string> = {
  solicitor: "Solicitors & conveyancing",
  planning_consultant: "Planning consultants",
  architect: "Architects & design",
  finance_broker: "Finance & bridging",
  surveyor: "Surveyors & building control",
  accountant: "Accountants & tax",
  insurance: "Insurance",
  compliance: "Ofsted & compliance",
  other: "Other specialist services",
};

export const serviceCategories = Object.keys(serviceCategoryLabels) as ServiceCategory[];

export const directoryStatusLabels: Record<DirectoryStatus, string> = {
  draft: "Draft",
  pending: "Awaiting review",
  published: "Published",
  rejected: "Rejected",
  archived: "Archived",
};

export const advertPlacementLabels: Record<AdvertPlacement, string> = {
  homepage: "Homepage",
  search: "Search results",
  listing: "Property page",
  directory: "Services directory",
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export interface DirectoryFilters {
  q?: string | undefined;
  category?: ServiceCategory | undefined;
  region?: string | undefined;
}

export const providersQuery = (filters: DirectoryFilters = {}) =>
  queryOptions({
    queryKey: ["service-providers", filters],
    queryFn: async () => {
      let query = supabase
        .from("service_providers")
        .select("*")
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("company_name");

      if (filters.category) query = query.eq("category", filters.category);
      if (filters.region) query = query.contains("regions", [filters.region]);
      if (filters.q) {
        query = query.or(
          `company_name.ilike.%${filters.q}%,tagline.ilike.%${filters.q}%,description.ilike.%${filters.q}%`,
        );
      }

      const { data, error } = await query;
      if (error) throw error;
      const rows = (data ?? []) as ProviderRow[];
      return rows.sort((a, b) => {
        const fpDiff = Number(Boolean(b.is_founding_partner)) - Number(Boolean(a.is_founding_partner));
        if (fpDiff !== 0) return fpDiff;
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
        return a.company_name.localeCompare(b.company_name);
      });
    },
  });

export const providerBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["service-provider", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_providers")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data as ProviderRow | null;
    },
  });

export const advertsQuery = (placement: AdvertPlacement) =>
  queryOptions({
    queryKey: ["adverts", placement],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("adverts")
        .select("*")
        .eq("placement", placement)
        .eq("active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const now = Date.now();
      return (data as AdvertRow[]).filter(
        (a) =>
          (!a.starts_at || new Date(a.starts_at).getTime() <= now) &&
          (!a.ends_at || new Date(a.ends_at).getTime() > now),
      );
    },
  });
