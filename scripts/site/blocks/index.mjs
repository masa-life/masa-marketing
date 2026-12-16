// Every block a page can name in <!-- render:NAME -->.
import { charterClaim } from "./charter.mjs";
import { pricing } from "./pricing.mjs";
import { testimonials } from "./testimonials.mjs";

export const BLOCKS = {
  "charter-claim": charterClaim,
  pricing,
  testimonials,
};
