import logoAsset from "@/assets/c2-logo.png.asset.json";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      src={logoAsset.url}
      alt={`${site.brand.name} logo`}
      width={64}
      height={64}
      className={cn("size-9 object-contain", className)}
    />
  );
}
