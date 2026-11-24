import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, House, Scale, Mail, Search } from "lucide-react";
import { useId, useState } from "react";
import heroImage from "@/assets/hero-property.jpg";
import { AdvertSlot } from "@/components/site/advert-slot";
import { ListingCard } from "@/components/site/listing-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { legal } from "@/config/legal";
import { newsletterSegments, subscribeToNewsletter, type NewsletterSegment } from "@/lib/newsletter";
import { c2StatusLabels, propertiesQuery } from "@/lib/properties";
import { selectHomeProperties } from "@/lib/home-properties";

const title = "C2 Property Connect — UK Children's Home Property";
const description = "C2 Property Connect connects people looking to buy or lease children's home property with owners, landlords and agents looking to sell or let it. An advertising and introduction platform — we take no part in the transaction.";
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const properties = useQuery(propertiesQuery({ sort: "newest" }));
  const topProperties = selectHomeProperties(properties.data ?? []);
  const [q, setQ] = useState("");
  const [transaction, setTransaction] = useState("any");
  const [status, setStatus] = useState("any");
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const runSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/properties", search: {
      ...(q ? { q } : {}), ...(transaction !== "any" ? { transaction } : {}),
      ...(status !== "any" ? { status } : {}),
    } as never });
  };
  return (
    <div className="reference-home">
      <section className="reference-hero relative isolate">
        <img src={heroImage} alt="Illustrative British residential property, not an advertised listing" width={1920} height={1088} className="absolute inset-0 size-full object-cover" />
        <div className="reference-hero-shade absolute inset-0" />
        <div className="home-container relative text-home-light">
          <p className="home-eyebrow hero-eyebrow">The UK children's home property marketplace</p>
          <h1>Care property: <em>to buy, to lease,<br className="hidden sm:block" /> to sell, to let</em>.</h1>
          <p className="hero-description">We connect people looking to buy or lease a children's home property with the owners, landlords and agents looking to sell or let one. We advertise the properties and make the introduction — we have no part in the deal itself.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button variant="homeGold" size="lg" asChild><Link to="/properties">Buy or lease a property <ArrowUpRight /></Link></Button>
            <Button variant="homeGold" size="lg" asChild><Link to="/list-your-property">Sell or let a property</Link></Button>
          </div>
        </div>
      </section>
      <div className="home-container home-search-wrap relative">
        <form onSubmit={runSearch} className="home-search" aria-label="Specialist property search">
          <div><Label htmlFor="q">Location or postcode</Label><Input id="q" value={q} onChange={e => setQ(e.target.value)} placeholder="Town, county or outward postcode" className="mt-2" /></div>
          <SelectField label="I'm looking to" value={transaction} onChange={setTransaction} options={[["any", "Buy or lease"], ["sale", "Buy"], ["lease", "Lease"]]} />
          <SelectField label="Use class" value={status} onChange={setStatus} options={[["any", "Any planning status"], ...Object.entries(c2StatusLabels).map(([v, l]) => [v, l] as [string, string])]} />
          <Button variant="homeGold" type="submit" size="lg">Search <Search /></Button>
        </form>
        <Link to="/properties" className="home-text-link mt-3 flex items-center justify-end gap-2">More filters and all listings <ArrowRight className="size-4" /></Link>
      </div>
      <section className="home-container home-purpose" aria-labelledby="home-purpose-heading">
        <div className="home-purpose-head">
          <p className="home-eyebrow">What this website is</p>
          <h2 id="home-purpose-heading">Two sides of one market.</h2>
          <p className="home-purpose-description">C2 Property Connect is a marketplace, not an estate agency. We publish property advertisements and put the two sides in touch. We do not value properties, negotiate prices, hold deposits or take part in any transaction.</p>
        </div>
        <div className="home-purpose-grid">
          <div className="home-purpose-side home-purpose-demand">
            <span className="home-eyebrow">Looking to buy or lease</span>
            <h3>Buyers, tenants and operators</h3>
            <p>Search properties for sale and to let, save what suits you, and send an enquiry straight to the advertiser. Tell us what you need if you cannot find it.</p>
            <div className="home-purpose-actions">
              <Link to="/properties" className="home-text-link">Search properties <ArrowRight className="size-4" /></Link>
              <Link to="/wanted" className="home-text-link">Post a requirement <ArrowRight className="size-4" /></Link>
            </div>
          </div>
          <div className="home-purpose-side home-purpose-supply">
            <span className="home-eyebrow">Looking to sell or let</span>
            <h3>Sellers, landlords and agents</h3>
            <p>Advertise a property for sale or to let, reach members already searching this market, and receive enquiries directly in your own inbox.</p>
            <div className="home-purpose-actions">
              <Link to="/list-your-property" className="home-text-link">Advertise a property <ArrowRight className="size-4" /></Link>
              <Link to="/pricing" className="home-text-link">See advertising options <ArrowRight className="size-4" /></Link>
            </div>
          </div>
        </div>
        <p className="home-purpose-note">{legal.short}</p>
      </section>
      <section className="home-container home-section" aria-labelledby="home-properties-heading">
        <div className="home-section-head">
          <div><p className="home-eyebrow">From the marketplace</p><h2 id="home-properties-heading">Properties to explore.</h2></div>
          <Link to="/properties" className="home-text-link justify-self-start md:justify-self-end">View all properties <ArrowRight className="size-4" /></Link>
        </div>
        {properties.isPending ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading properties" role="status">
            {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-96 animate-pulse rounded-md bg-home-light" />)}
          </div>
        ) : properties.isError ? (
          <div className="border-y border-border py-6"><p>Properties couldn’t be loaded right now.</p><Button variant="homeTeal" className="mt-3" onClick={() => properties.refetch()}>Try again</Button></div>
        ) : topProperties.length ? (
          <>
            {properties.data && properties.data.length < 20 ? <p className="mb-6 border-l-2 border-home-gold pl-4 text-sm text-muted-foreground">We’re a new marketplace, with properties being added regularly. Check back for new opportunities.</p> : null}
            <div className="home-listings grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topProperties.map(property => <ListingCard key={property.id} property={property} />)}
            </div>
          </>
        ) : <p className="border-y border-border py-6 text-muted-foreground">New properties will appear here as listings are published.</p>}
      </section>
      <section className="home-container home-section home-pathways">
        <div className="home-section-head">
          <div><p className="home-eyebrow">If you are looking to buy or lease</p><h2>Start with what you<br className="hidden sm:block" /> need to find.</h2></div>
          <p>Search properties for sale and to let, or tell owners and landlords what you are looking for so they can come to you.</p>
        </div>
        <div className="home-three-grid">
          <Link to="/properties" search={{ transaction: "sale" } as never} className="home-path home-path-sale"><span className="home-eyebrow">01 / For sale</span><h3>Buy a property</h3><p>Explore suitable homes and properties with potential for children's residential care.</p><ArrowUpRight className="home-card-arrow" /></Link>
          <Link to="/properties" search={{ transaction: "lease" } as never} className="home-path home-path-lease"><span className="home-eyebrow">02 / To let</span><h3>Lease a property</h3><p>Browse opportunities to lease, with property details available through the marketplace.</p><ArrowUpRight className="home-card-arrow" /></Link>
          <Link to="/wanted" className="home-path home-path-wanted"><span className="home-eyebrow">03 / Wanted</span><h3>Share what you need</h3><p>Post a requirement and help owners understand the property an operator is seeking.</p><ArrowUpRight className="home-card-arrow" /></Link>
        </div>
      </section>
      <section className="home-market-band">
        <div className="home-container home-market-grid">
          <div><p className="home-eyebrow">If you are looking to sell or let</p><h2>Sell or let to a market<br className="hidden sm:block" /> that is already looking.</h2><p className="home-band-description">Advertise a children's home property for sale or to let. Members searching this market see it, and enquiries come to you directly.</p><Link to="/list-your-property" className="home-text-link home-light-link">Advertise a property <ArrowRight className="size-4" /></Link></div>
          <div className="home-member-grid">
            <Link to="/list-your-property" className="home-member-item"><span className="home-eyebrow">For sellers</span><h3>Sell a property</h3><span className="home-member-action">Advertise for sale <ArrowUpRight /></span></Link>
            <Link to="/list-your-property" className="home-member-item"><span className="home-eyebrow">For landlords and agents</span><h3>Let a property</h3><span className="home-member-action">Advertise to let <ArrowUpRight /></span></Link>
            <Link to="/wanted" className="home-member-item"><span className="home-eyebrow">For buyers and tenants</span><h3>Post a requirement</h3><span className="home-member-action">Share what you need <ArrowUpRight /></span></Link>
            <Link to="/services" className="home-member-item"><span className="home-eyebrow">For professionals</span><h3>Be discovered</h3><span className="home-member-action">View the directory <ArrowUpRight /></span></Link>
          </div>
        </div>
      </section>
      <section className="home-container home-section">
        <div className="home-section-head"><div><p className="home-eyebrow">Beyond the listing</p><h2>Specialist support, all<br className="hidden sm:block" /> in one place.</h2></div><p>Explore practical information and tools for the care-property market. Each resource is designed to support your own research and due diligence.</p></div>
        <div className="home-three-grid">
          <Link to="/services" className="home-support home-support-services"><House className="home-support-icon" /><h3>Professional services</h3><p>Find planning consultants, solicitors, surveyors and care-sector advisers.</p><span className="home-text-link">Explore the directory <ArrowUpRight className="size-4" /></span></Link>
          <Link to="/guides" className="home-support home-support-resources"><Scale className="home-support-icon" /><h3>Planning resources</h3><p>Read about C2 use class, property considerations and operator requirements.</p><span className="home-text-link">Read the resources <ArrowUpRight className="size-4" /></span></Link>
          <Link to="/deal-calculator" className="home-support home-support-calculator"><ArrowUpRight className="home-support-icon" /><h3>Deal calculator</h3><p>Model purchase costs, finance, rental income and cash flow assumptions.</p><span className="home-text-link">Explore the calculator <ArrowUpRight className="size-4" /></span></Link>
        </div>
        <p className="home-legal-note">{legal.professional} Calculator estimates are not financial, tax, planning or legal advice.</p>
      </section>
      <section className="home-process-band">
        <div className="home-container home-process-grid">
          <div><p className="home-eyebrow">Clear from the outset</p><h2>A straightforward<br className="hidden sm:block" /> marketplace.</h2><p className="home-process-description">C2 Property Connect is an advertising and connection platform. We publish listings and pass enquiries on — we have no input into price, negotiation or any transaction agreed between users.</p><Link to="/legal/$doc" params={{ doc: "terms" }} className="home-text-link">How the platform works <ArrowRight className="size-4" /></Link></div>
          <div className="home-steps">
            <div><p className="home-eyebrow">01 / Discover</p><h3>Search the marketplace</h3><p>Use location and property details to narrow your search.</p></div>
            <div><p className="home-eyebrow">02 / Connect</p><h3>Review full information</h3><p>Sign in to access listing details and enquiry options, subject to membership.</p></div>
            <div><p className="home-eyebrow">03 / Advertise</p><h3>Submit for review</h3><p>Advertisers provide property information and photographs for review before publication.</p></div>
            <div><p className="home-eyebrow">04 / Due diligence</p><h3>Make your own checks</h3><p>Users conduct their own due diligence and agree any transaction directly.</p></div>
          </div>
        </div>
      </section>
      <section className="home-container home-newsletter-section">
        <div className="home-newsletter">
          <div><p className="home-eyebrow">Stay close to the market</p><h2>Property updates, without the noise.</h2><p>New listings, professional directory additions and platform updates. Unsubscribe in one click.</p></div>
          <Button variant="homeTeal" size="lg" onClick={() => setNewsletterOpen(v => !v)} aria-expanded={newsletterOpen} aria-controls="home-newsletter-form">{newsletterOpen ? "Close sign up" : "Sign up for updates"} <ArrowUpRight /></Button>
          {newsletterOpen && <div id="home-newsletter-form" className="home-newsletter-form"><NewsletterSignup /></div>}
        </div>
      </section>
      <AdvertSlot placement="homepage" className="py-4" />
      <div className="home-container pb-5 home-legal-note">{legal.positioning}</div>
    </div>
  );
}

function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [segment, setSegment] = useState<NewsletterSegment>("investor");
  const [done, setDone] = useState(false);

  const subscribe = useMutation({
    mutationFn: () => subscribeToNewsletter({ email, segment, source: "homepage" }),
    onSuccess: () => setDone(true),
    onError: () => toast.error("Could not subscribe right now — please try again."),
  });

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (email.includes("@")) subscribe.mutate();
      }}
    >
      <Label htmlFor="newsletter-email">Email address</Label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <Input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.co.uk"
          className="min-w-48 flex-1"
        />
        <Button type="submit" disabled={subscribe.isPending}>
          <Mail className="size-4" /> {subscribe.isPending ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      <div className="mt-3">
        <Label htmlFor="newsletter-segment" className="text-xs">
          I am a…
        </Label>
        <Select value={segment} onValueChange={(v) => setSegment(v as NewsletterSegment)}>
          <SelectTrigger id="newsletter-segment" className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {newsletterSegments.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {done
          ? "Thanks — you'll receive the next monthly edition."
          : "Manage your preferences any time from your account."}
      </p>
    </form>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-label={label} className="mt-1.5 w-full capitalize">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, l]) => (
            <SelectItem key={v} value={v} className="capitalize">
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

