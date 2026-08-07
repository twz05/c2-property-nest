import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "my_favourites",
  title: "My saved properties",
  description: "List the C2 Property Connect listings the signed-in user has saved as favourites.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("favourites")
      .select("id,created_at,properties(id,slug,title,town,transaction,price,rent_pcm,c2_status)")
      .eq("user_id", ctx.getUserId() as string)
      .order("created_at", { ascending: false });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const favourites = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify({ count: favourites.length, favourites }) }],
      structuredContent: { count: favourites.length, favourites },
    };
  },
});
