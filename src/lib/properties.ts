import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { isActivePublicListing } from "@/lib/availability";

export type PropertyRow = Database["public"]["Tables"]["properties"]["Row"];
export type TransactionType = Database["public"]["Enums"]["transaction_type"];
export type C2Status = Database["public"]["Enums"]["c2_status"];

export const c2StatusLabels: Record<C2Status, string> = {
  c2_approved: "C2 Approved",
  c2_potential: "C2 Potential",
  planning_submitted: "Planning Submitted",
  former_childrens_home: "Former Children's Home",
  former_care_home: "Former Care Home",
  existing_operational: "Existing Operational Home",
};

export const propertyTypes = [
  "detached",
  "semi-detached",
  "terraced",
  "bungalow",
  "former care home",
  "purpose-built",
  "other",
] as const;

export const ukRegions = [
  "North East",
  "North West",
  "Yorkshire & Humber",
  "East Midlands",
  "West Midlands",
  "East of England",
  "London",
  "South East",
  "South West",
  "Wales",
  "Scotland",
  "Northern Ireland",
] as const;

export interface PropertyFilters {
  q?: string | undefined;
  transaction?: TransactionType | undefined;
  status?: C2Status | undefined;
  region?: string | undefined;
  propertyType?: string | undefined;
  beds?: number | undefined;
  capacity?: number | undefined;
  maxPrice?: number | undefined;
  maxRent?: number | undefined;
  sort?: "newest" | "price_asc" | "price_desc" | "featured" | undefined;
}

export const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);

export const priceLabel = (p: PropertyRow) =>
  p.transaction === "lease"
    ? p.rent_pcm
      ? `${gbp(Number(p.rent_pcm))} pcm`
      : "Rent on application"
    : p.price
      ? gbp(Number(p.price))
      : "Price on application";

async function fetchProperties(filters: PropertyFilters) {
  let query = supabase.from("properties").select("*").eq("status", "published");

  if (filters.transaction) query = query.eq("transaction", filters.transaction);
  if (filters.status) query = query.eq("c2_status", filters.status);
  if (filters.region) query = query.eq("region", filters.region);
  if (filters.propertyType) query = query.eq("property_type", filters.propertyType);
  if (filters.beds) query = query.gte("bedrooms", filters.beds);
  if (filters.capacity) query = query.gte("capacity", filters.capacity);
  if (filters.maxPrice) query = query.lte("price", filters.maxPrice);
  if (filters.maxRent) query = query.lte("rent_pcm", filters.maxRent);
  if (filters.q) {
    const q = `%${filters.q}%`;
    query = query.or(
      `town.ilike.${q},outward_postcode.ilike.${q},county.ilike.${q},local_authority.ilike.${q},title.ilike.${q}`,
    );
  }

  switch (filters.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false, nullsFirst: false });
      break;
    case "featured":
      query = query.order("featured", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).filter((row) => isActivePublicListing(row));
}

export const propertiesQuery = (filters: PropertyFilters = {}) =>
  queryOptions({
    queryKey: ["properties", filters],
    queryFn: () => fetchProperties(filters),
  });

export const propertyBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["property", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
