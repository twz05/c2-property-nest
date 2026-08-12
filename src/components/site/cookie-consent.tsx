import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "@tanstack/react-router";

export type CookiePreferences = {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "c2pc-cookie-consent";
const OPEN_EVENT = "c2pc:open-cookie-preferences";

const allOff: CookiePreferences = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

const allOn: CookiePreferences = {
  necessary: true,
  functional: true,
  analytics: true,
  marketing: true,
};

export function openCookiePreferences() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

function read(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CookiePreferences) : null;
  } catch {
    return null;
  }
}

/**
 * UK GDPR consent gate. No non-essential cookie or tracking script should be
 * loaded until the matching category returns true here.
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);
  const [prefs, setPrefs] = useState<CookiePreferences>(allOff);

  useEffect(() => {
    const stored = read();
    if (stored) setPrefs(stored);
    else setVisible(true);

    const open = () => {
      setPrefs(read() ?? allOff);
      setManaging(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const save = (next: CookiePreferences) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — treat as session-only consent */
    }
    setPrefs(next);
    setManaging(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-card p-4 shadow-2xl sm:p-5"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold">We use cookies</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Necessary cookies keep you signed in and the site secure. With your consent we also
              use functional, analytics and marketing cookies. Read our{" "}
              <Link
                to="/legal/$doc"
                params={{ doc: "cookies" }}
                className="underline underline-offset-4"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => save(allOn)}>
              Accept all
            </Button>
            <Button size="sm" variant="outline" onClick={() => save(allOff)}>
              Reject non-essential
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setManaging((v) => !v)}>
              Manage preferences
            </Button>
          </div>
        </div>

        {managing ? (
          <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <Row label="Necessary" description="Sign-in, security and core features." checked disabled />
            <Row
              label="Functional"
              description="Remembers preferences such as saved filters."
              checked={prefs.functional}
              onChange={(v) => setPrefs({ ...prefs, functional: v })}
            />
            <Row
              label="Analytics"
              description="Aggregated usage of pages and listings."
              checked={prefs.analytics}
              onChange={(v) => setPrefs({ ...prefs, analytics: v })}
            />
            <Row
              label="Marketing"
              description="Campaign measurement and relevant advertising."
              checked={prefs.marketing}
              onChange={(v) => setPrefs({ ...prefs, marketing: v })}
            />
            <div className="sm:col-span-2">
              <Button size="sm" onClick={() => save(prefs)}>
                Save preferences
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Row({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg bg-secondary/60 p-3">
      <div>
        <p className="text-xs font-semibold">{label}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p>
      </div>
      <Switch
        checked={checked}
        {...(disabled ? { disabled: true } : {})}
        {...(onChange ? { onCheckedChange: onChange } : {})}
      />
    </div>
  );
}
