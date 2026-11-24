import { BrandLogo } from "@/components/site/brand-logo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";

const title = `Set a new password | ${site.brand.name}`;
const description = "Choose a new password for your C2 Property Connect account.";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase delivers the recovery session via the URL hash on arrival.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => {
      if (s.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14">
      <BrandLogo className="mb-4 size-12" />
      <h1 className="font-display text-2xl font-bold">Set a new password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {ready
          ? "Choose a new password for your account. You'll stay signed in afterwards."
          : "Open this page from the reset link in your email to continue."}
      </p>

      <form
        className="panel mt-6 space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (password.length < 8) {
            toast.error("Use at least 8 characters.");
            return;
          }
          if (password !== confirm) {
            toast.error("Passwords do not match.");
            return;
          }
          setLoading(true);
          const { error } = await supabase.auth.updateUser({ password });
          setLoading(false);
          if (error) {
            toast.error(error.message);
            return;
          }
          toast.success("Password updated.");
          navigate({ to: "/dashboard", replace: true });
        }}
      >
        <div>
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5"
            disabled={!ready}
          />
        </div>
        <div>
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1.5"
            disabled={!ready}
          />
        </div>
        <Button type="submit" className="w-full min-h-11" disabled={loading || !ready}>
          {loading ? "Updating..." : "Update password"}
        </Button>
      </form>

      <p className="mt-6 text-xs text-muted-foreground">
        Link expired or not working?{" "}
        <Link to="/auth" className="underline">
          Request a new reset email
        </Link>
        .
      </p>
    </div>
  );
}
