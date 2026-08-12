import { BrandLogo } from "@/components/site/brand-logo";
import { openCookiePreferences } from "@/components/site/cookie-consent";
import { Link } from "@tanstack/react-router";
import { legal, legalDocs } from "@/config/legal";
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
      { to: "/pricing", label: "Membership & pricing", search: undefined },
      { to: "/guides", label: "Guides", search: undefined },
      { to: "/services", label: "Professional services", search: undefined },
      { to: "/deal-calculator", label: "Deal calculator", search: undefined },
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

        <div className="text-sm">
          <p className="eyebrow text-navy-foreground/60">Legal</p>
          <ul className="mt-4 space-y-2 text-navy-foreground/80">
            {legalDocs.map((d) => (
              <li key={d.slug}>
                <Link to="/legal/$doc" params={{ doc: d.slug }} className="hover:underline">
                  {d.title}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="hover:underline"
              >
                Cookie preferences
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-6 text-xs text-navy-foreground/60">
          <p>{legal.positioning}</p>
          <p>
            © {new Date().getFullYear()} {site.brand.name}. Not an estate agent, deal sourcer,
            broker, surveyor, planning consultant or financial adviser.
          </p>
        </div>
      </div>
    </footer>
  );
}
