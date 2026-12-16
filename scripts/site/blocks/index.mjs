// Every block a page can name in <!-- render:NAME -->.
import { charterClaim } from "./charter.mjs";
import { pricing } from "./pricing.mjs";
import { testimonials } from "./testimonials.mjs";
import { support } from "./support.mjs";
import { heroCta } from "./hero.mjs";

export const BLOCKS = {
  "charter-claim": charterClaim,
  pricing,
  testimonials,
  support,
  "hero-cta": heroCta,
};
