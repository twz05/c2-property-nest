import { BrandLogo } from "@/components/site/brand-logo";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { site } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

const title = `Login or register | ${site.brand.name}`;
const description =
  "Sign in to the C2 Property Connect membership area to manage listings, favourites and enquiries.";

function safeNext(v: unknown): string | undefined {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : undefined;
}

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { next?: string } => {
    const next = safeNext(s['next']);
    return next ? { next } : {};
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      if (next) {
        window.location.href = next;
        return;
      }
      navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate, next]);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14">
      <BrandLogo className="mb-4 size-12" />
      <h1 className="font-display text-2xl font-bold">Your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in to manage your properties, saved listings and enquiries.
      </p>

      <Tabs defaultValue="login" className="mt-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <LoginForm next={next} />
        </TabsContent>
        <TabsContent value="register">
          <RegisterForm next={next} />
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wide text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton next={next} />
      <p className="mt-2 text-xs text-muted-foreground">
        Signing in with Google uses the name on your Google account.
      </p>

      <p className="mt-8 text-xs text-muted-foreground">
        By continuing you agree that your details may be used to operate your account. See our{" "}
        <Link to="/guides" className="underline">
          resources
        </Link>{" "}
        for guidance. {site.disclaimer}
      </p>
    </div>
  );
}

function GoogleButton({ next }: { next?: string | undefined }) {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="outline"
      className="mt-4 min-h-11"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        const result = await lovable.auth.signInWithOAuth("google", {
          redirect_uri: next ? window.location.origin + next : window.location.origin,
        });
        if (result.error) {
          toast.error("Google sign-in failed. Please try again.");
          setLoading(false);
          return;
        }
        if (result.redirected) return;
        window.location.href = next ?? "/dashboard";
      }}
    >
      Continue with Google
    </Button>
  );
}

function LoginForm({ next }: { next?: string | undefined }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [reset, setReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  if (reset) {
    return (
      <form
        className="mt-4 space-y-5 py-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
          });
          setLoading(false);
          if (error) {
            toast.error(error.message);
            return;
          }
          setResetSent(true);
        }}
      >
        <div>
          <h2 className="font-display text-lg font-semibold">Reset your password</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the email on your account and we'll send you a secure link to set a new password.
          </p>
        </div>
        {resetSent ? (
          <p className="rounded-lg border border-border bg-secondary/40 p-4 text-sm">
            If an account exists for {email}, a reset link is on its way. The link expires shortly.
            Check your spam folder if it doesn't arrive.
          </p>
        ) : (
          <>
            <div>
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full min-h-11" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </Button>
          </>
        )}
        <Button variant="link"
          type="button"
          className="h-auto p-0 text-sm text-muted-foreground underline"
          onClick={() => {
            setReset(false);
            setResetSent(false);
          }}
        >
          Back to sign in
        </Button>
      </form>
    );
  }

  return (
    <form
      className="mt-4 space-y-5 py-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setLoading(false);
        if (error) {
          toast.error(error.message);
          return;
        }
        if (next) {
          window.location.href = next;
          return;
        }
        navigate({ to: "/dashboard" });
      }}
    >
      <div>
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password">Password</Label>
          <Button variant="link"
            type="button"
            className="h-auto p-0 text-xs text-muted-foreground underline"
            onClick={() => setReset(true)}
          >
            Forgot password?
          </Button>
        </div>
        <Input
          id="login-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <Button type="submit" className="w-full min-h-11" disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}

function RegisterForm({ next }: { next?: string | undefined }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    organisation: "",
    phone: "",
    account_type: "operator",
  });
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="panel mt-4 p-5 text-sm">
        <p className="font-semibold">Account created</p>
        <p className="mt-2 text-muted-foreground">
          Your membership for {form.email} is active. Taking you to your dashboard...
        </p>
      </div>
    );
  }


  return (
    <form
      className="mt-4 space-y-5 py-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const firstName = form.first_name.trim();
        const lastName = form.last_name.trim();
        if (firstName.length < 2) {
          toast.error("Please enter your first name.");
          return;
        }
        if (lastName.length < 2) {
          toast.error("Please enter your last name.");
          return;
        }
        const fullName = `${firstName} ${lastName}`;
        setLoading(true);
        const { data, error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: next ? window.location.origin + next : window.location.origin,
            data: {
              first_name: firstName,
              last_name: lastName,
              full_name: fullName,
              organisation: form.organisation,
              phone: form.phone,
              account_type: form.account_type,
            },
          },
        });
        if (error) {
          setLoading(false);
          toast.error(error.message);
          return;
        }
        if (!data.session) {
          const signIn = await supabase.auth.signInWithPassword({
            email: form.email,
            password: form.password,
          });
          if (signIn.error) {
            setLoading(false);
            toast.error(signIn.error.message);
            return;
          }
        }
        setLoading(false);
        setSent(true);
        window.location.href = next ?? "/dashboard";

      }}
    >
      <div>
        <Label>Account type</Label>
        <Select
          value={form.account_type}
          onValueChange={(v) => setForm((f) => ({ ...f, account_type: v }))}
        >
          <SelectTrigger className="mt-1.5 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="operator">Children's home operator</SelectItem>
            <SelectItem value="advertiser">Advertiser (landlord, investor, agent)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {(
        [
          ["first_name", "First name (required)", "text", true],
          ["last_name", "Last name (required)", "text", true],
          ["organisation", "Organisation", "text", false],
          ["phone", "Phone", "tel", false],
          ["email", "Email (required)", "email", true],
          ["password", "Password", "password", true],
        ] as [keyof typeof form, string, string, boolean][]
      ).map(([key, label, type, required]) => (
        <div key={key}>
          <Label htmlFor={`reg-${key}`}>{label}</Label>
          <Input
            id={`reg-${key}`}
            type={type}
            required={required}
            maxLength={255}
            {...(key === "password" ? { minLength: 8 } : {})}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            className="mt-1.5"
          />
        </div>
      ))}
      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5"
        />
        I consent to {site.brand.name} storing these details to operate my account.
      </label>
      <Button type="submit" className="w-full min-h-11" disabled={loading || !consent}>
        {loading ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
