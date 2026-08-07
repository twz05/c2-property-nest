import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "search_properties",
  title: "Search C2 properties",
  description:
    "Search published C2 children's-home property listings on C2 Property Connect by keyword, town, region, transaction type, C2 planning status, bedrooms and budget.",
  inputSchema: {
    query: z.string().optional().describe("Free text matched against title, town and summary."),
    transaction: z.enum(["sale", "lease"]).optional().describe("Buy (sale) or lease listings."),
    c2_status: z
      .enum([
        "c2_approved",
        "c2_potential",
        "planning_submitted",
        "former_childrens_home",
        "former_care_home",
        "existing_operational",
      ])
      .optional(),
    region: z.string().optional().describe("UK region, e.g. West Midlands."),
    min_bedrooms: z.number().int().optional(),
    max_price: z.number().int().optional().describe("Maximum asking price for sale listings (GBP)."),
    max_rent_pcm: z.number().int().optional().describe("Maximum monthly rent for lease listings (GBP)."),
    limit: z.number().int().optional().describe("Max results, default 20."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (input) => {
    const supabase = supabaseAnon();
    let q = supabase
      .from("properties")
      .select(
        "id,slug,title,town,outward_postcode,region,transaction,c2_status,price,rent_pcm,bedrooms,bathrooms,capacity,property_type,summary,featured,created_at",
      )
      .eq("status", "published")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(Math.min(input.limit ?? 20, 50));

    if (input.query) {
      const like = `%${input.query}%`;
      q = q.or(`title.ilike.${like},town.ilike.${like},summary.ilike.${like}`);
    }
    if (input.transaction) q = q.eq("transaction", input.transaction);
    if (input.c2_status) q = q.eq("c2_status", input.c2_status);
    if (input.region) q = q.eq("region", input.region);
    if (input.min_bedrooms !== undefined) q = q.gte("bedrooms", input.min_bedrooms);
    if (input.max_price !== undefined) q = q.lte("price", input.max_price);
    if (input.max_rent_pcm !== undefined) q = q.lte("rent_pcm", input.max_rent_pcm);

    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const results = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify({ count: results.length, results }) }],
      structuredContent: { count: results.length, results },
    };
  },
});
