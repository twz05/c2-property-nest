import { BrandLogo } from "@/components/site/brand-logo";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/properties", label: "Properties" },
  { to: "/wanted", label: "Wanted" },
  
  { to: "/services", label: "Services" },
  { to: "/guides", label: "Resources" },
  { to: "/pricing", label: "Membership" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      if (!user) return false;
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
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
    <header className="reference-header sticky top-0 z-50 border-b border-home-light/15 bg-home-header text-home-light">
      <div className="header-container mx-auto flex min-h-14 max-w-7xl items-center gap-4 px-4">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
          <BrandLogo className="size-10 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="header-brand-name block text-xl text-home-light">
              {site.brand.name}
            </span>
          </span>
        </Link>

        <nav className="site-navigation mx-auto hidden items-center gap-3 lg:flex">
          {nav.map((item) => (
            item.to === "/properties" ? <DropdownMenu key={item.label}>
              <DropdownMenuTrigger className="header-properties flex items-center gap-1.5 py-2 text-sm text-home-light">Properties <ChevronDown className="size-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem asChild><Link to="/properties">All properties</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/properties" search={{ transaction: "sale" } as never}>Buy a property</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/properties" search={{ transaction: "lease" } as never}>Lease a property</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu> :
            <Link
              key={item.label}
              to={item.to}
              className="py-2 text-sm font-medium whitespace-nowrap text-home-light/90 transition-colors hover:text-home-gold"
              activeProps={{ className: "text-home-gold" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {user ? (
            <>
              {isAdmin.data ? (
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to="/admin-listings">
                    <ShieldCheck className="size-4" /> Admin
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
                Sign in
              </Link>
            </Button>
          )}
          <Button asChild variant="homeGold" className="hidden lg:inline-flex"><Link to="/list-your-property">List a property <ArrowUpRight /></Link></Button>
          <Button
            variant="outline"
            size="icon"
            className="border-home-light/30 bg-transparent text-home-light hover:bg-home-light/10 hover:text-home-light lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
      </div>

      <div className={cn("border-t border-home-light/15 lg:hidden", open ? "block" : "hidden")}>
        <nav className="mx-auto flex max-w-7xl flex-col p-2">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-medium text-home-light/90"
              activeProps={{ className: "text-home-gold bg-home-light/10" }}
            >
              {item.label}
            </Link>
          ))}
          <Link to="/list-your-property" onClick={() => setOpen(false)} className="px-3 py-3 text-sm font-semibold text-home-gold">List a property</Link>
          <Link
            to={user ? "/dashboard" : "/auth"}
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-3 text-sm font-semibold text-home-gold"
          >
            {user ? "My dashboard" : "Sign in / Register"}
          </Link>
          {isAdmin.data ? (
            <Link
              to="/admin-listings"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-semibold text-home-gold"
            >
              Listings admin
            </Link>
          ) : null}

        </nav>
      </div>
    </header>
  );
}
