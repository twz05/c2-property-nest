import { createFileRoute } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { site } from "@/config/site";


const title = `C2 planning guides | ${site.brand.name}`;
const description =
  "Plain English guides to C2 use class, change of use for children's homes, what rent a children's home can pay, and how operators assess a property.";

export const Route = createFileRoute("/guides")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: GuidesPage,
});

const guides = [
  {
    q: "What is C2 use class, and does a children's home always need it?",
    a: "C2 is the 'residential institutions' use class, covering residential care homes, hospitals and children's homes. A small home for up to six children with carers living as a single household can sometimes fall under C3, but most local authorities expect a change of use application for a staffed rota home. Always take pre application advice before committing.",
  },
  {
    q: "How do I get C2 consent on an ordinary house?",
    a: "Submit a change of use application to the local planning authority. Expect to address parking and highways, noise and neighbour amenity, the suitability of the location for young people, and access to schools and services. Determination typically takes 8 to 13 weeks. A supporting statement from the intended operator materially improves the outcome.",
  },
  {
    q: "How much rent can a children's home pay?",
    a: "Lease levels are driven by placement income, not local residential comparables. Typical UK leases run £3,000 to £10,000 pcm depending on capacity, region and whether the property is consented. A three child home in the Midlands commonly supports £4,000 to £4,500 pcm on a 10 year FRI lease.",
  },
  {
    q: "What makes a property attractive to an operator?",
    a: "Detached or end terrace with limited shared boundaries; four to six bedrooms so children, staff sleeping accommodation and an office all fit; two reception rooms; off street parking for several vehicles; an enclosed garden; and a settled residential street with good transport links and school access.",
  },
  {
    q: "How does Ofsted registration relate to planning?",
    a: "They are separate. Planning permits the use; Ofsted registers the provider and the premises against the Children's Homes Regulations. A property can hold C2 consent and still fail on suitability, so operators assess layout, fire safety and location alongside the planning position.",
  },
  {
    q: "What returns do C2 investors target?",
    a: "Gross yields of 12 to 20% are common where a consented property is let to an established operator. The premium reflects the planning risk taken and the specialist tenant base. Model voids, time to let again and repairing obligations before comparing to standard buy to let.",
  },
];

function GuidesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="eyebrow text-primary">Knowledge base</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">C2 planning &amp; leasing guides</h1>
      <p className="mt-3 text-muted-foreground">
        The questions landlords, investors and new operators ask us most. General information only,
        not planning or investment advice.
      </p>

      <Accordion type="single" collapsible className="mt-8">
        {guides.map((g) => (
          <AccordionItem key={g.q} value={g.q}>
            <AccordionTrigger className="text-left text-base font-semibold">{g.q}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground">{g.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
