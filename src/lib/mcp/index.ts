import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchProperties from "./tools/search-properties";
import getProperty from "./tools/get-property";
import myListings from "./tools/my-listings";
import myEnquiries from "./tools/my-enquiries";
import myFavourites from "./tools/my-favourites";
import sendEnquiry from "./tools/send-enquiry";

// The OAuth issuer must be the direct Supabase host; the project ref is the only
// value that survives publish unchanged.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "c2-property-connect",
  title: "C2 Property Connect",
  version: "0.1.0",
  instructions:
    "Tools for C2 Property Connect, the UK marketplace for C2 children's-home properties. Use `search_properties` and `get_property` to browse published listings, and the signed-in user's `my_listings`, `my_enquiries`, `my_favourites` and `send_enquiry` tools for their own account. Listings are advertiser-provided: never state that a property is approved for planning, registration or Ofsted purposes based on its listed status.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  // Cast: the SDK's tool type requires `outputSchema` under exactOptionalPropertyTypes.
  tools: [searchProperties, getProperty, myListings, myEnquiries, myFavourites, sendEnquiry] as never,
});
