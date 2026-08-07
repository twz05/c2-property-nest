import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "get_property",
  title: "Get property details",
  description:
    "Fetch the full public detail of one published C2 Property Connect listing by its slug or id, including accommodation, planning status and price or rent.",
  inputSchema: {
    slug_or_id: z.string().describe("The listing slug (preferred) or its UUID."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug_or_id }) => {
    const supabase = supabaseAnon();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug_or_id);
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("status", "published")
      .eq(isUuid ? "id" : "slug", slug_or_id)
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data)
      return {
        content: [{ type: "text", text: `No published listing found for "${slug_or_id}".` }],
        isError: true,
      };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { property: data },
    };
  },
});
