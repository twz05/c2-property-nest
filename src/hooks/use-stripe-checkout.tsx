import { useCallback, useState } from "react";
import { StripeEmbeddedCheckout } from "@/components/site/stripe-embedded-checkout";

interface CheckoutOptions {
  priceId: string;
  propertyId?: string;
  returnUrl?: string;
}

export function useStripeCheckout() {
  const [options, setOptions] = useState<CheckoutOptions | null>(null);

  const openCheckout = useCallback((opts: CheckoutOptions) => setOptions(opts), []);
  const closeCheckout = useCallback(() => setOptions(null), []);

  const checkoutElement = options ? <StripeEmbeddedCheckout {...options} /> : null;

  return { openCheckout, closeCheckout, isOpen: Boolean(options), checkoutElement };
}
