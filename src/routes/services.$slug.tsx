import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Award, Building2, Globe, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdvertSlot } from "@/components/site/advert-slot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { providerBySlugQuery, serviceCategoryLabels } from "@/lib/directory";

export const Route = createFileRoute("/services/$slug")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ");
    const title = `${name}: professional services | ${site.brand.name}`;
    const description = `Specialist adviser listed in the ${site.brand.name} professional services directory for UK children's home and supported-living property.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ProviderPage,
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold">We couldn&apos;t load this profile</h1>
      <Button asChild className="mt-6">
        <Link to="/services">Back to the directory</Link>
      </Button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold">Profile not found</h1>
      <Button asChild className="mt-6">
        <Link to="/services">Back to the directory</Link>
      </Button>
    </div>
  ),
});

function ProviderPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const provider = useQuery(providerBySlugQuery(slug));

  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });

  const send = useMutation({
    mutationFn: async () => {
      if (!provider.data) throw new Error("Profile unavailable");
      const { error } = await supabase.from("service_enquiries").insert({
        provider_id: provider.data.id,
        sender_id: user?.id ?? null,
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        message: form.message,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Enquiry sent");
      setForm({ name: "", email: "", phone: "", message: "" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (provider.isLoading) {
    return <p className="mx-auto max-w-5xl px-4 py-20 text-muted-foreground">Loading...</p>;
  }
  if (!provider.data) throw notFound();
  const p = provider.data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Link to="/services" className="text-sm text-muted-foreground hover:text-foreground">
        Back to professional services
      </Link>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        {p.logo_url ? (
          <img
            src={p.logo_url}
            alt={`${p.company_name} logo`}
            className="size-16 rounded-md object-contain"
          />
        ) : (
          <span className="flex size-16 items-center justify-center rounded-md bg-secondary">
            <Building2 className="size-7 text-muted-foreground" />
          </span>
        )}
        <div>
          <h1 className="font-display text-3xl font-bold">{p.company_name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {serviceCategoryLabels[p.category]}
            {p.tagline ? `, ${p.tagline}` : ""}
          </p>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {p.is_founding_partner ? (
            <Badge className="gap-1 bg-amber-600 text-white hover:bg-amber-700">
              <Award className="size-3.5" /> Founding Partner
            </Badge>
          ) : null}
          {p.featured ? <Badge variant="secondary">Featured</Badge> : null}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {p.description ? (
            <section className="border-t border-border py-6">
              <h2 className="font-display text-lg font-bold">About</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {p.description}
              </p>
            </section>
          ) : null}

          {p.services.length > 0 ? (
            <section className="border-t border-border py-6">
              <h2 className="font-display text-lg font-bold">Services</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.services.map((s) => (
                  <li key={s} className="rounded-md bg-secondary px-2.5 py-1 text-xs">
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {p.regions.length > 0 ? (
            <section className="border-t border-border py-6">
              <h2 className="font-display text-lg font-bold">Coverage</h2>
              <p className="mt-2 text-sm text-muted-foreground">{p.regions.join(", ")}</p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6">
          <section className="border-t border-border py-6">
            <h2 className="font-display text-lg font-bold">Contact</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {p.website ? (
                <li className="flex items-center gap-2">
                  <Globe className="size-4 text-muted-foreground" />
                  <a
                    href={p.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate hover:text-primary"
                  >
                    {p.website.replace(/^https?:\/\//, "")}
                  </a>
                </li>
              ) : null}
              {p.phone ? (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" />
                  <a href={`tel:${p.phone}`} className="hover:text-primary">
                    {p.phone}
                  </a>
                </li>
              ) : null}
              {p.email ? (
                <li className="flex items-center gap-2">
                  <Mail className="size-4 text-muted-foreground" />
                  <a href={`mailto:${p.email}`} className="truncate hover:text-primary">
                    {p.email}
                  </a>
                </li>
              ) : null}
            </ul>
          </section>

          <form
            className="space-y-4 border-t border-border py-6"
            onSubmit={(e) => {
              e.preventDefault();
              send.mutate();
            }}
          >
            <h2 className="font-display text-lg font-bold">Send an enquiry</h2>
            <div className="space-y-1.5">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="message">How can they help?</Label>
              <Textarea
                id="message"
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={send.isPending}>
              {send.isPending ? "Sending..." : "Send enquiry"}
            </Button>
          </form>
        </aside>
      </div>

      <AdvertSlot placement="directory" className="mt-12 px-0" />
    </div>
  );
}
