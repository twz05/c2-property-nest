import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "send_enquiry",
  title: "Send an enquiry",
  description:
    "Send an enquiry to the advertiser of a published C2 Property Connect listing on behalf of the signed-in user.",
  inputSchema: {
    property_id: z.string().describe("UUID of the published listing to enquire about."),
    name: z.string().describe("Contact name for the enquiry."),
    email: z.string().describe("Contact email address."),
    message: z.string().describe("The enquiry message."),
    organisation: z.string().optional(),
    phone: z.string().optional(),
    role: z.string().optional().describe("e.g. operator, investor, agent."),
    preferred_contact: z.enum(["email", "phone"]).optional(),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated())
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        property_id: input.property_id,
        sender_id: ctx.getUserId() as string,
        name: input.name,
        email: input.email,
        message: input.message,
        organisation: input.organisation ?? null,
        phone: input.phone ?? null,
        role: input.role ?? null,
        preferred_contact: input.preferred_contact ?? "email",
      })
      .select("id,property_id,status,created_at")
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify({ enquiry: data }) }],
      structuredContent: { enquiry: data },
    };
  },
});
