import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type DealAiInput = {
  summary: string;
};

export type DealAiResult = { text: string } | { error: string };

/**
 * Pro Insights: AI interpretation of a deterministic deal appraisal.
 * The maths is always computed client-side; the model only narrates it.
 */
export const interpretDeal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: DealAiInput) => {
    if (!data?.summary || data.summary.length > 4000) throw new Error("Invalid appraisal payload");
    return data;
  })
  .handler(async ({ data, context }): Promise<DealAiResult> => {
    const { supabase, userId } = context;

    const [{ data: isAdmin }, profile] = await Promise.all([
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
      supabase.from("profiles").select("membership").eq("id", userId).maybeSingle(),
    ]);
    const plan = profile.data?.membership ?? "free";
    const allowed =
      isAdmin === true ||
      ["pro_insights", "professional", "seller_unlimited", "complimentary"].includes(plan);
    if (!allowed) return { error: "Pro Insights membership required for AI analysis." };

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { error: "AI analysis is not configured." };

    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content:
                "You are a UK children's home (Use Class C2) property analyst. Interpret the supplied deal figures for an investor or operator. Be concise (max 200 words), use British English and pounds sterling, and structure the reply as: Verdict, Key risks, What to check next. Never invent figures that were not supplied. Always close with a one-line reminder that this is not financial or planning advice.",
            },
            { role: "user", content: data.summary },
          ],
        }),
      });

      if (response.status === 429) return { error: "AI is busy right now — try again shortly." };
      if (response.status === 402) return { error: "AI credits exhausted. Please top up." };
      if (!response.ok) return { error: "AI analysis failed. Please try again." };

      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) return { error: "No analysis returned." };
      return { text };
    } catch {
      return { error: "AI analysis failed. Please try again." };
    }
  });
