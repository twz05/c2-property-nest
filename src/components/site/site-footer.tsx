import { BrandLogo } from "@/components/site/brand-logo";
import { Link } from "@tanstack/react-router";
import { site } from "@/config/site";

const columns = [
  {
    heading: "Marketplace",
    links: [
      { to: "/properties", label: "All properties", search: undefined },
      { to: "/properties", label: "For sale", search: { transaction: "sale" } },
      { to: "/properties", label: "To lease", search: { transaction: "lease" } },
    ],
  },
  {
    heading: "Members",
    links: [
      { to: "/operators", label: "For operators", search: undefined },
      { to: "/list-your-property", label: "List a property", search: undefined },
      { to: "/pricing", label: "Pricing", search: undefined },
    ],
  },
  {
    heading: "Resources",
    links: [
      { to: "/guides", label: "Guides", search: undefined },
      { to: "/auth", label: "Login / Register", search: undefined },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 surface-brand">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-background">
              <BrandLogo className="size-7" />
            </span>
            <p className="font-display text-base font-bold">{site.brand.name}</p>
          </div>
          <p className="mt-3 max-w-xs text-sm text-navy-foreground/70">{site.brand.tagline}</p>
          {site.contact.email ? (
            <a
              href={`mailto:${site.contact.email}`}
              className="mt-4 inline-block text-sm text-navy-foreground/80 underline underline-offset-4"
            >
              {site.contact.email}
            </a>
          ) : null}
        </div>
        {columns.map((col) => (
          <div key={col.heading} className="text-sm">
            <p className="eyebrow text-navy-foreground/60">{col.heading}</p>
            <ul className="mt-4 space-y-2 text-navy-foreground/80">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} search={l.search as never} className="hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-6 text-xs text-navy-foreground/60">
          <p>{site.disclaimer}</p>
          <p>
            © {new Date().getFullYear()} {site.brand.name}. We are not an estate agent, surveyor,
            planning consultant, financial adviser or regulator.
          </p>
        </div>
      </div>
    </footer>
  );
}
