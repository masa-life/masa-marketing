// Every block a page can name in <!-- render:NAME -->.
import { charterClaim } from "./charter.mjs";
import { pricing } from "./pricing.mjs";
import { testimonials } from "./testimonials.mjs";
import { support } from "./support.mjs";
import { heroCta } from "./hero.mjs";
import { navCta } from "./appstore.mjs";
import { charterIos } from "./charterIos.mjs";
import { headIos } from "./headIos.mjs";
import { pressIos } from "./press.mjs";

export const BLOCKS = {
  "charter-claim": charterClaim,
  pricing,
  testimonials,
  support,
  "hero-cta": heroCta,
  "nav-cta": navCta,
  "charter-ios": charterIos,
  "head-ios": headIos,
  "press-ios": pressIos,
};
