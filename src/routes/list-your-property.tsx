import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { c2StatusLabels } from "@/lib/properties";

const title = "List your property for C2 lease or sale | C2 Property Exchange UK";
const description =
  "Advertise your house, former care home or development to UK children's home operators and C2 investors. Listings from £99 — sale, lease, or both.";

export const Route = createFileRoute("/list-your-property")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ListPropertyPage,
});

function ListPropertyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="eyebrow text-primary">Landlords · Investors · Agents</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">List your property</h1>
      <p className="mt-3 text-muted-foreground">
        Tell us about the property and how you'd like to offer it. We'll check whether C2 consent is
        realistic in that local authority and match it against live operator requirements before your
        listing goes live.
      </p>

      <form
        className="mt-10 space-y-5 rounded-xl border border-border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Property submitted", {
            description: "We'll review it and come back within one working day.",
          });
          (e.target as HTMLFormElement).reset();
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact">Your name</Label>
            <Input id="contact" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="town">Town</Label>
            <Input id="town" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="postcode">Postcode area</Label>
            <Input id="postcode" placeholder="e.g. ST3" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="beds">Bedrooms</Label>
            <Input id="beds" inputMode="numeric" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="price">Guide price or rent (£)</Label>
            <Input id="price" inputMode="numeric" className="mt-1.5" />
          </div>
          <div>
            <Label>Offered as</Label>
            <Select defaultValue="Sale or lease">
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="For sale">For sale</SelectItem>
                <SelectItem value="To lease">To lease</SelectItem>
                <SelectItem value="Sale or lease">Sale or lease</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Planning status</Label>
            <Select defaultValue="c2_potential">
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(c2StatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="details">Property details</Label>
          <Textarea
            id="details"
            rows={5}
            className="mt-1.5"
            placeholder="Layout, staff accommodation, parking, garden, any planning history or pre-application advice."
          />
        </div>

        <Button type="submit" className="w-full sm:w-auto">
          Submit property
        </Button>
        <p className="text-xs text-muted-foreground">
          Submitting costs nothing. You choose a listing package once we've confirmed the property is
          a realistic C2 opportunity.
        </p>
      </form>
    </div>
  );
}
