import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "my_enquiries",
  title: "My enquiries",
  description:
    "List the enquiries the signed-in user has sent about C2 Property Connect listings, with their current status.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("enquiries")
      .select("id,property_id,message,status,preferred_contact,created_at,properties(title,town,slug)")
      .eq("sender_id", ctx.getUserId() as string)
      .order("created_at", { ascending: false });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const enquiries = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify({ count: enquiries.length, enquiries }) }],
      structuredContent: { count: enquiries.length, enquiries },
    };
  },
});
