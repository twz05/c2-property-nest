import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Megaphone, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/site/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { notifyRequestPosted } from "@/lib/notifications.functions";
import { propertyTypes, ukRegions } from "@/lib/properties";

const title = `Wanted — property requests | ${site.brand.name}`;
const description =
  "See what C2 operators, investors and landlords are actively looking for across the UK — and post your own requirement for sourcers and agents to match.";

export const Route = createFileRoute("/wanted")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WantedPage,
});

type FormState = {
  headline: string;
  transaction: "sale" | "lease";
  region: string;
  areas: string;
  property_type: string;
  bedrooms_min: string;
  capacity_min: string;
  budget_max: string;
  details: string;
};

const empty: FormState = {
  headline: "",
  transaction: "sale",
  region: "",
  areas: "",
  property_type: "",
  bedrooms_min: "",
  capacity_min: "",
  budget_max: "",
  details: "",
};

function WantedPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(empty);
  const [open, setOpen] = useState(false);

  const requests = useQuery({
    queryKey: ["property-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("property_requests")
        .select("*")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const profile = useQuery({
    queryKey: ["profile-name", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("first_name, last_name, full_name, organisation")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const num = (v: string) => (v.trim() === "" ? null : Number(v));

  const post = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in first.");
      if (form.headline.trim().length < 6)
        throw new Error("Give your requirement a short headline.");
      const displayName =
        profile.data?.organisation ||
        [profile.data?.first_name, profile.data?.last_name].filter(Boolean).join(" ") ||
        profile.data?.full_name ||
        "C2 member";

      const { data, error } = await supabase
        .from("property_requests")
        .insert({
          user_id: user.id,
          display_name: displayName,
          headline: form.headline.trim(),
          transaction: form.transaction,
          region: form.region || null,
          areas: form.areas.trim() || null,
          property_type: form.property_type || null,
          bedrooms_min: num(form.bedrooms_min),
          capacity_min: num(form.capacity_min),
          budget_max: num(form.budget_max),
          details: form.details.trim() || null,
        })
        .select("id")
        .single();
      if (error) throw error;
      try {
        await notifyRequestPosted({ data: { requestId: data.id } });
      } catch {
        /* the request is live even if the alert email fails */
      }
    },
    onSuccess: () => {
      toast.success("Your request is live on the Wanted board.");
      setForm(empty);
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["property-requests"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("property_requests").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request removed.");
      void queryClient.invalidateQueries({ queryKey: ["property-requests"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow text-primary">Wanted</p>
      <h1 className="mt-2 font-display text-3xl font-bold">What buyers and tenants are after</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Operators, investors and providers post the properties they are actively looking for. If
        you have something that fits, get in touch with us and we'll connect you.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {user ? (
          <Button onClick={() => setOpen((v) => !v)}>
            <Megaphone className="size-4" /> {open ? "Close form" : "Post what you want"}
          </Button>
        ) : (
          <Button asChild>
            <Link to="/auth" search={{ next: "/wanted" }}>
              Sign in to post a request
            </Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <a href={`mailto:${site.contact.email}`}>Got a match? Email us</a>
        </Button>
      </div>

      {user && open ? (
        <form
          className="panel mt-6 grid gap-4 p-6 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            post.mutate();
          }}
        >
          <div className="sm:col-span-2">
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              value={form.headline}
              onChange={(e) => set("headline", e.target.value)}
              placeholder="e.g. 6-bed C2 home wanted in Greater Manchester"
              required
            />
          </div>

          <div>
            <Label htmlFor="transaction">Buying or leasing</Label>
            <Select
              value={form.transaction}
              onValueChange={(v) => set("transaction", v as FormState["transaction"])}
            >
              <SelectTrigger id="transaction">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sale">Looking to buy</SelectItem>
                <SelectItem value="lease">Looking to lease</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="region">Region</Label>
            <Select value={form.region} onValueChange={(v) => set("region", v)}>
              <SelectTrigger id="region">
                <SelectValue placeholder="Any region" />
              </SelectTrigger>
              <SelectContent>
                {ukRegions.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="areas">Towns or areas</Label>
            <Input
              id="areas"
              value={form.areas}
              onChange={(e) => set("areas", e.target.value)}
              placeholder="Bolton, Wigan, Salford"
            />
          </div>

          <div>
            <Label htmlFor="ptype">Property type</Label>
            <Select value={form.property_type} onValueChange={(v) => set("property_type", v)}>
              <SelectTrigger id="ptype">
                <SelectValue placeholder="Any type" />
              </SelectTrigger>
              <SelectContent>
                {propertyTypes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="beds">Minimum bedrooms</Label>
            <Input
              id="beds"
              type="number"
              min={0}
              value={form.bedrooms_min}
              onChange={(e) => set("bedrooms_min", e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="cap">Minimum capacity</Label>
            <Input
              id="cap"
              type="number"
              min={0}
              value={form.capacity_min}
              onChange={(e) => set("capacity_min", e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="budget">
              Maximum budget ({form.transaction === "lease" ? "£ per month" : "£ purchase price"})
            </Label>
            <Input
              id="budget"
              type="number"
              min={0}
              value={form.budget_max}
              onChange={(e) => set("budget_max", e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="details">Anything else</Label>
            <Textarea
              id="details"
              rows={4}
              value={form.details}
              onChange={(e) => set("details", e.target.value)}
              placeholder="Planning status, timescales, condition, staff accommodation…"
            />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={post.isPending}>
              {post.isPending ? "Posting…" : "Post request"}
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              Your name or company is shown with the request. Your email and phone number are
              never published — enquiries come through us.
            </p>
          </div>
        </form>
      ) : null}

      <div className="mt-10">
        {requests.isLoading ? (
          <div className="panel h-40 animate-pulse bg-secondary/60" />
        ) : requests.data && requests.data.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {requests.data.map((r) => (
              <li key={r.id} className="panel p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase">
                    {r.transaction === "lease" ? "Wants to lease" : "Wants to buy"}
                  </span>
                  {user?.id === r.user_id ? (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Remove request"
                      onClick={() => remove.mutate(r.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  ) : null}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold">{r.headline}</h2>
                {r.areas || r.region ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" />
                    {[r.areas, r.region].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
                <ul className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {r.property_type ? <Chip>{r.property_type}</Chip> : null}
                  {r.bedrooms_min ? <Chip>{r.bedrooms_min}+ bedrooms</Chip> : null}
                  {r.capacity_min ? <Chip>Capacity {r.capacity_min}+</Chip> : null}
                  {r.budget_max ? (
                    <Chip>
                      Up to £{Number(r.budget_max).toLocaleString("en-GB")}
                      {r.transaction === "lease" ? " pcm" : ""}
                    </Chip>
                  ) : null}
                </ul>
                {r.details ? <p className="mt-3 text-sm">{r.details}</p> : null}
                <p className="mt-4 text-xs text-muted-foreground">
                  Posted by {r.display_name ?? "C2 member"} ·{" "}
                  {new Date(r.created_at).toLocaleDateString("en-GB")}
                </p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <a
                    href={`mailto:${site.contact.email}?subject=${encodeURIComponent(
                      `Wanted request: ${r.headline}`,
                    )}`}
                  >
                    I have something suitable
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Nothing added at the moment"
            body="No requirements have been posted yet. If you're looking for a specific C2 property, post it here and sourcers will see it."
            action={
              user ? (
                <Button onClick={() => setOpen(true)}>Post what you want</Button>
              ) : (
                <Button asChild>
                  <Link to="/auth" search={{ next: "/wanted" }}>
                    Sign in to post a request
                  </Link>
                </Button>
              )
            }
          />
        )}
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <li className="rounded-full border border-border bg-background px-2.5 py-1">{children}</li>
  );
}
