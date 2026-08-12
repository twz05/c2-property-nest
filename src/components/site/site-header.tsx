import { BrandLogo } from "@/components/site/brand-logo";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, Plus, ShieldCheck, User, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/properties", label: "Buy", search: { transaction: "sale" } },
  { to: "/properties", label: "Lease", search: { transaction: "lease" } },
  { to: "/list-your-property", label: "List Property" },
  { to: "/operators", label: "For Operators" },
  { to: "/services", label: "Services" },
  { to: "/deal-calculator", label: "Deal Calculator" },
  { to: "/guides", label: "Resources" },
  { to: "/pricing", label: "Pricing" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user!.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  };


  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
          <BrandLogo className="size-9 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[15px] font-bold tracking-tight text-foreground">
              {site.brand.name}
            </span>
            <span className="hidden max-w-[13rem] truncate text-[10px] tracking-[0.08em] text-muted-foreground uppercase xl:block">
              {site.brand.subtitle}
            </span>
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              {...("search" in item ? { search: item.search as never } : {})}
              className="relative rounded-md px-2.5 py-2 text-[12.5px] font-semibold tracking-[0.03em] whitespace-nowrap text-muted-foreground transition-colors after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--yield)] after:transition-transform hover:text-foreground hover:after:scale-x-100"
              activeProps={{ className: "text-foreground after:scale-x-100" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link to="/list-your-property">
              <Plus className="size-4" /> Add Property
            </Link>
          </Button>
          {user ? (
            <>
              {isAdmin.data ? (
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to="/admin-listings">
                    <ShieldCheck className="size-4" /> Listings admin
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/dashboard">
                  <User className="size-4" /> Dashboard
                </Link>
              </Button>

              <Button
                variant="outline"
                size="icon"
                aria-label="Sign out"
                onClick={signOut}
                className="hidden sm:inline-flex"
              >
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/auth">
                <User className="size-4" /> Login / Register
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
      </div>

      <div className={cn("border-t border-border lg:hidden", open ? "block" : "hidden")}>
        <nav className="mx-auto flex max-w-7xl flex-col p-2">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              {...("search" in item ? { search: item.search as never } : {})}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-medium text-muted-foreground"
              activeProps={{ className: "text-foreground bg-secondary" }}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to={user ? "/dashboard" : "/auth"}
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-3 text-sm font-semibold text-primary"
          >
            {user ? "My dashboard" : "Login / Register"}
          </Link>
          {isAdmin.data ? (
            <Link
              to="/admin-listings"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-semibold text-primary"
            >
              Listings admin
            </Link>
          ) : null}

        </nav>
      </div>
    </header>
  );
}
