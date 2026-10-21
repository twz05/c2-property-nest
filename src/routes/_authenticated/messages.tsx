import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Inbox, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/site/empty-state";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/messages")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Messages — ${site.brand.name}` },
      { name: "description", content: "Your enquiry conversations." },
      { property: "og:title", content: `Messages — ${site.brand.name}` },
      { property: "og:description", content: "Your enquiry conversations." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MessagesPage,
});

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function MessagesPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, first_name, last_name")
        .eq("id", user.id)
        .maybeSingle();
      return data;
    },
  });

  const threads = useQuery({
    queryKey: ["threads", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("id, name, email, sender_id, created_at, property_id, properties(title, slug, owner_id)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const messages = useQuery({
    queryKey: ["thread-messages", activeId],
    enabled: Boolean(activeId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("enquiry_id", activeId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const unread = useQuery({
    queryKey: ["unread-messages", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("enquiry_id")
        .is("read_at", null)
        .neq("sender_id", user.id);
      if (error) throw error;
      const counts: Record<string, number> = {};
      for (const m of data ?? []) counts[m.enquiry_id] = (counts[m.enquiry_id] ?? 0) + 1;
      return counts;
    },
  });

  // Mark the open thread as read.
  useEffect(() => {
    if (!activeId || !messages.data?.length) return;
    const unreadIds = messages.data
      .filter((m) => m.sender_id !== user.id && !m.read_at)
      .map((m) => m.id);
    if (unreadIds.length === 0) return;
    void supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .in("id", unreadIds)
      .then(() => {
        void queryClient.invalidateQueries({ queryKey: ["unread-messages", user.id] });
      });
  }, [activeId, messages.data, user.id, queryClient]);

  const send = useMutation({
    mutationFn: async () => {
      const body = reply.trim();
      if (!activeId) throw new Error("Choose a conversation first.");
      if (body.length === 0) throw new Error("Write a message first.");
      if (body.length > 2000) throw new Error("Messages are limited to 2000 characters.");
      const senderName =
        profile.data?.full_name ??
        [profile.data?.first_name, profile.data?.last_name].filter(Boolean).join(" ") ??
        null;
      const { error } = await supabase.from("messages").insert({
        enquiry_id: activeId,
        sender_id: user.id,
        sender_name: senderName,
        body,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setReply("");
      void queryClient.invalidateQueries({ queryKey: ["thread-messages", activeId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = threads.data ?? [];
  const active = list.find((t) => t.id === activeId) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center gap-2">
        <Inbox className="size-5 text-primary" />
        <h1 className="font-display text-2xl font-bold">Messages</h1>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Every enquiry on your listings, and every enquiry you send, becomes a conversation here.
        Replies land back in the other person's inbox.
      </p>

      {threads.isLoading ? (
        <div className="panel mt-6 h-64 animate-pulse bg-secondary/60" />
      ) : list.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No messages yet"
            body="When someone enquires about your listing — or you enquire about a property — the conversation appears here."
            action={
              <Button asChild>
                <Link to="/properties">Browse properties</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
          <ul className="panel max-h-[70vh] divide-y divide-border overflow-y-auto p-0">
            {list.map((t) => {
              const count = unread.data?.[t.id] ?? 0;
              const isOwner = t.properties?.owner_id === user.id;
              return (
                <li key={t.id}>
                  <Button variant="ghost"
                    type="button"
                    onClick={() => setActiveId(t.id)}
                    className={cn(
                      "h-auto w-full flex-col items-stretch whitespace-normal p-4 text-left transition hover:bg-secondary/60",
                      activeId === t.id && "bg-secondary",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold">
                        {isOwner ? t.name : (t.properties?.title ?? "Enquiry")}
                      </span>
                      {count > 0 ? (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                          {count}
                        </span>
                      ) : null}
                    </div>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {isOwner ? "Enquiry received" : "Enquiry sent"} ·{" "}
                      {t.properties?.title ?? "Listing"}
                    </span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {when(t.created_at)}
                    </span>
                  </Button>
                </li>
              );
            })}
          </ul>

          <div className="panel flex max-h-[70vh] flex-col p-0">
            {!active ? (
              <p className="p-8 text-center text-sm text-muted-foreground">
                Select a conversation to read and reply.
              </p>
            ) : (
              <>
                <div className="border-b border-border p-4">
                  <p className="text-sm font-semibold">{active.properties?.title ?? "Enquiry"}</p>
                  <p className="text-xs text-muted-foreground">
                    With {active.properties?.owner_id === user.id ? active.name : "the advertiser"}
                    {active.properties?.slug ? (
                      <>
                        {" · "}
                        <Link
                          to="/properties/$id"
                          params={{ id: active.properties.slug }}
                          className="underline"
                        >
                          View listing
                        </Link>
                      </>
                    ) : null}
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {(messages.data ?? []).map((m) => {
                    const mine = m.sender_id === user.id;
                    return (
                      <div
                        key={m.id}
                        className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                      >
                        <div
                          className={cn(
                            "max-w-[85%] break-words rounded-md px-3 py-2 text-sm",
                            mine
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-secondary",
                          )}
                        >
                          <p className="whitespace-pre-line">{m.body}</p>
                        </div>
                        <span className="mt-1 text-[11px] text-muted-foreground">
                          {mine ? "You" : (m.sender_name ?? "Them")} · {when(m.created_at)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  className="flex items-end gap-2 border-t border-border p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send.mutate();
                  }}
                >
                  <Textarea
                    rows={2}
                    maxLength={2000}
                    placeholder="Write a reply…"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" className="min-h-11" disabled={send.isPending}>
                    <Send className="size-4" /> Send
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
