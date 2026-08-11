const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-center text-sm text-destructive">
        Payments are not configured for this build yet, so checkout is unavailable.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full border-b border-border bg-secondary px-4 py-2 text-center text-sm text-muted-foreground">
        Payments in the preview are in test mode — no money is taken.
      </div>
    );
  }
  return null;
}
