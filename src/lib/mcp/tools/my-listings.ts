import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "my_listings",
  title: "My listings",
  description:
    "List the C2 Property Connect listings owned by the signed-in advertiser, including drafts and pending listings with their status.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("properties")
      .select("id,slug,title,town,transaction,c2_status,status,price,rent_pcm,created_at,updated_at")
      .eq("owner_id", ctx.getUserId() as string)
      .order("updated_at", { ascending: false });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const listings = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify({ count: listings.length, listings }) }],
      structuredContent: { count: listings.length, listings },
    };
  },
});
