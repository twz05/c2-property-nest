import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 surface-navy">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-base font-bold">C2 Property Exchange UK</p>
          <p className="mt-3 max-w-xs text-sm text-navy-foreground/70">
            The specialist marketplace connecting landlords and investors with children's home
            operators across the UK.
          </p>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-navy-foreground/60">Marketplace</p>
          <ul className="mt-4 space-y-2 text-navy-foreground/80">
            <li>
              <Link to="/properties">Search properties</Link>
            </li>
            <li>
              <Link to="/properties" search={{ tenure: "To lease" }}>
                Lease opportunities
              </Link>
            </li>
            <li>
              <Link to="/properties" search={{ tenure: "For sale" }}>
                C2 investments for sale
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-navy-foreground/60">Members</p>
          <ul className="mt-4 space-y-2 text-navy-foreground/80">
            <li>
              <Link to="/operators">Operator membership</Link>
            </li>
            <li>
              <Link to="/list-your-property">Find a tenant/operator</Link>
            </li>
            <li>
              <Link to="/pricing">Listing packages</Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-navy-foreground/60">Knowledge</p>
          <ul className="mt-4 space-y-2 text-navy-foreground/80">
            <li>
              <Link to="/guides">C2 planning guides</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-navy-foreground/60">
          © {new Date().getFullYear()} C2 Property Exchange UK. Listing information is provided by
          advertisers and is not planning or investment advice.
        </p>
      </div>
    </footer>
  );
}
