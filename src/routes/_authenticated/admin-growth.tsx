import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Mail, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/site/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useMembership } from "@/hooks/use-membership";
import { newsletterSegments, segmentLabel } from "@/lib/newsletter";

export const Route = createFileRoute("/_authenticated/admin-growth")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Audience and growth | C2 Property Connect" },
    { name: "description", content: "Manage C2 Property Connect newsletter subscribers and audience segments." },
    { property: "og:title", content: "Audience and growth | C2 Property Connect" },
    { property: "og:description", content: "Manage C2 Property Connect newsletter subscribers and audience segments." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AdminGrowthPage,
});

type Subscriber = {
  id: string;
  email: string;
  segment: string;
  source: string | null;
  subscribed: boolean;
  created_at: string;
};

function AdminGrowthPage() {
  const { isAdmin, loading } = useMembership();
  const queryClient = useQueryClient();
  const [segment, setSegment] = useState<string>("all");
  const [term, setTerm] = useState("");

  const subscribers = useQuery({
    queryKey: ["newsletter-subscribers"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("id, email, segment, source, subscribed, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Subscriber[];
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Subscriber removed");
      queryClient.invalidateQueries({ queryKey: ["newsletter-subscribers"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = useMemo(() => {
    const list = subscribers.data ?? [];
    return list.filter(
      (r) =>
        (segment === "all" || r.segment === segment) &&
        (term.trim() === "" || r.email.toLowerCase().includes(term.trim().toLowerCase())),
    );
  }, [subscribers.data, segment, term]);

  const exportCsv = () => {
    const csv = [
      "email,segment,source,subscribed,created_at",
      ...rows.map((r) =>
        [r.email, r.segment, r.source ?? "", String(r.subscribed), r.created_at].join(","),
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "c2-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-14 text-muted-foreground">Loading...</div>;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState title="Admins only" body="This area is restricted to administrators." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow text-primary">Admin</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Audience & growth</h1>
      <p className="mt-2 text-muted-foreground">
        Newsletter subscribers captured across the site, segmented so you can send the right update
        to investors, operators, agents and professional advisers.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search email"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="max-w-64"
        />
        <div className="flex flex-wrap gap-1.5">
          {[{ value: "all", label: "All" }, ...newsletterSegments].map((s) => (
            <Button
              key={s.value}
              size="sm"
              variant={segment === s.value ? "default" : "outline"}
              onClick={() => setSegment(s.value)}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <Button size="sm" variant="outline" className="ml-auto" onClick={exportCsv}>
          <Download className="size-4" /> Export CSV
        </Button>
      </div>

      <div className="panel mt-6 p-5">
        <div className="flex items-center gap-2">
          <Mail className="size-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">
            {rows.length} subscriber{rows.length === 1 ? "" : "s"}
          </h2>
        </div>

        {subscribers.isLoading ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading subscribers...</p>
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No subscribers match this filter yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2">Email</th>
                  <th className="py-2">Segment</th>
                  <th className="py-2">Source</th>
                  <th className="py-2">Joined</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="py-2">{r.email}</td>
                    <td className="py-2">
                      <Badge variant="secondary">{segmentLabel(r.segment)}</Badge>
                    </td>
                    <td className="py-2 text-muted-foreground">{r.source ?? "-"}</td>
                    <td className="py-2 text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString("en-GB")}
                    </td>
                    <td className="py-2 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => remove.mutate(r.id)}
                        aria-label={`Remove ${r.email}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
