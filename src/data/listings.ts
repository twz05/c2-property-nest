import prop1 from "@/assets/prop-1.jpg";
import prop2 from "@/assets/prop-2.jpg";
import prop3 from "@/assets/prop-3.jpg";
import hero from "@/assets/hero-house.jpg";

export type PlanningStatus =
  | "C2 approved"
  | "C2 potential"
  | "Former care home"
  | "Residential — suitable for C2 conversion";

export type Tenure = "For sale" | "To lease" | "Sale or lease";

export interface Listing {
  id: string;
  title: string;
  town: string;
  postcodeArea: string;
  localAuthority: string;
  region: string;
  tenure: Tenure;
  price?: number;
  rentPcm?: number;
  planning: PlanningStatus;
  bedrooms: number;
  capacity: number;
  staffAccommodation: boolean;
  parking: string;
  garden: string;
  featured: boolean;
  image: string;
  summary: string;
  ofstedNotes: string[];
  documents: string[];
}

export const listings: Listing[] = [
  {
    id: "c2-0142-stoke",
    title: "Detached 5-bed with C2 consent granted",
    town: "Stoke-on-Trent",
    postcodeArea: "ST3",
    localAuthority: "Stoke-on-Trent City Council",
    region: "West Midlands",
    tenure: "Sale or lease",
    price: 285000,
    rentPcm: 4500,
    planning: "C2 approved",
    bedrooms: 5,
    capacity: 3,
    staffAccommodation: true,
    parking: "Driveway for 4 vehicles",
    garden: "Enclosed rear garden, approx. 0.2 acre",
    featured: true,
    image: hero,
    summary:
      "Full C2 change of use granted in 2025 for a three-child home with sleep-in staff room. Recently rewired, fire alarm system to LD1 standard already installed and commissioned.",
    ofstedNotes: [
      "Separate sleep-in room with en-suite on first floor",
      "Two reception rooms allow quiet space plus communal space",
      "Registered fire risk assessment available on enquiry",
    ],
    documents: ["Planning decision notice", "Floor plans", "Fire risk assessment", "EPC"],
  },
  {
    id: "c2-0138-doncaster",
    title: "Former residential care home, 12 rooms",
    town: "Doncaster",
    postcodeArea: "DN4",
    localAuthority: "City of Doncaster Council",
    region: "Yorkshire & Humber",
    tenure: "For sale",
    price: 495000,
    planning: "Former care home",
    bedrooms: 12,
    capacity: 4,
    staffAccommodation: true,
    parking: "Tarmac car park, 8 spaces",
    garden: "Lawned grounds to side and rear",
    featured: true,
    image: prop2,
    summary:
      "Lawful C2 use established through previous elderly care operation. Suits reconfiguration to a small solo or dual-occupancy children's home with generous staff facilities.",
    ofstedNotes: [
      "Existing C2 use class — no change of use required",
      "Commercial kitchen in place",
      "Scope for two separate self-contained wings",
    ],
    documents: ["Lawful use evidence", "Floor plans", "Asbestos survey", "EPC"],
  },
  {
    id: "c2-0151-derby",
    title: "Modern 4-bed detached, garden and annexe",
    town: "Derby",
    postcodeArea: "DE24",
    localAuthority: "Derby City Council",
    region: "East Midlands",
    tenure: "To lease",
    rentPcm: 3800,
    planning: "C2 potential",
    bedrooms: 4,
    capacity: 2,
    staffAccommodation: true,
    parking: "Double driveway",
    garden: "South-facing rear garden with patio",
    featured: false,
    image: prop3,
    summary:
      "Landlord seeking a 10-year FRI lease to an established operator. Pre-application advice received from the LA indicating support for a two-child home.",
    ofstedNotes: [
      "Detached with no shared boundaries to habitable rooms",
      "Ground floor annexe suitable for staff office",
      "Quiet residential road, close to schools and bus routes",
    ],
    documents: ["Pre-application response", "Floor plans", "Draft heads of terms"],
  },
  {
    id: "c2-0126-wigan",
    title: "Substantial 6-bed semi, conversion opportunity",
    town: "Wigan",
    postcodeArea: "WN3",
    localAuthority: "Wigan Council",
    region: "North West",
    tenure: "For sale",
    price: 239950,
    planning: "Residential — suitable for C2 conversion",
    bedrooms: 6,
    capacity: 3,
    staffAccommodation: false,
    parking: "On-street plus rear hardstanding",
    garden: "Long rear garden",
    featured: false,
    image: prop1,
    summary:
      "Priced below the local C2 benchmark. Vendor open to a subject-to-planning purchase with a 6-month determination window.",
    ofstedNotes: [
      "Six bedrooms allow three children plus staff and office",
      "Would require change of use application",
      "No prior refusals recorded at this address",
    ],
    documents: ["Floor plans", "Title plan", "EPC"],
  },
  {
    id: "c2-0159-swansea",
    title: "C2 approved bungalow, single occupancy",
    town: "Swansea",
    postcodeArea: "SA6",
    localAuthority: "Swansea Council",
    region: "Wales",
    tenure: "To lease",
    rentPcm: 3200,
    planning: "C2 approved",
    bedrooms: 3,
    capacity: 1,
    staffAccommodation: true,
    parking: "Driveway for 3 vehicles",
    garden: "Level enclosed garden",
    featured: false,
    image: prop3,
    summary:
      "Solo placement home with consent in place. Fully accessible layout, ideal for complex-needs single occupancy at premium placement rates.",
    ofstedNotes: [
      "Single-storey, step-free throughout",
      "Dedicated staff sleep-in room",
      "Consent limited to one child plus staff",
    ],
    documents: ["Planning decision notice", "Floor plans", "Accessibility report"],
  },
  {
    id: "c2-0163-hull",
    title: "Detached 5-bed with staff flat, C2 submitted",
    town: "Hull",
    postcodeArea: "HU7",
    localAuthority: "Hull City Council",
    region: "Yorkshire & Humber",
    tenure: "Sale or lease",
    price: 265000,
    rentPcm: 4000,
    planning: "C2 potential",
    bedrooms: 5,
    capacity: 3,
    staffAccommodation: true,
    parking: "Driveway plus garage",
    garden: "Wrap-around garden, fully fenced",
    featured: true,
    image: prop1,
    summary:
      "Change of use application validated and pending determination. Available to purchase now or lease on completion of consent.",
    ofstedNotes: [
      "Self-contained staff flat above garage",
      "Two bathrooms plus downstairs WC",
      "Close to CAMHS services and secondary schools",
    ],
    documents: ["Submitted application pack", "Floor plans", "Site plan", "EPC"],
  },
];

export const planningStatuses: PlanningStatus[] = [
  "C2 approved",
  "C2 potential",
  "Former care home",
  "Residential — suitable for C2 conversion",
];

export const regions = Array.from(new Set(listings.map((l) => l.region))).sort();

export const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);

export const getListing = (id: string) => listings.find((l) => l.id === id);
