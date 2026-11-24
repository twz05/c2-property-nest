import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { useAuth } from "@/hooks/use-auth";

/** Routes anyone can view without an account. */
const PUBLIC_PREFIXES = ["/auth", "/reset-password", "/legal", "/.lovable", "/.mcp", "/mcp", "/.well-known"];

/** Routes public at this exact path only (children stay gated). */
const PUBLIC_EXACT = ["/properties", "/wanted"];

function isPublicPath(pathname: string) {
  if (pathname === "/") return true;
  if (PUBLIC_EXACT.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, loading } = useAuth();

  if (isPublicPath(pathname)) return <>{children}</>;

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-sm text-muted-foreground">Loading...</div>
    );
  }

  if (user) return <>{children}</>;

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="eyebrow text-primary">Members only</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Create your free account</h1>
      <p className="mt-3 text-muted-foreground">
        Sign up or log in to browse listings, contact advertisers and use the {site.brand.name}{" "}
        tools. It only takes a minute.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild className="min-h-11">
          <Link to="/auth" search={{ next: pathname }}>
            Sign up or log in
          </Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
