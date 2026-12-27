// Every block a page can name in <!-- render:NAME -->.
import { charterClaim } from "./charter.mjs";
import { pricing } from "./pricing.mjs";
import { faq } from "./faq.mjs";
import { testimonials } from "./testimonials.mjs";
import { support } from "./support.mjs";
import { startFree, heroCta, iosComing } from "./hero.mjs";
import { homeScreens } from "./home.mjs";
import { navCta } from "./appstore.mjs";
import { charterIos } from "./charterIos.mjs";
import { headIos } from "./headIos.mjs";
import { pressIos } from "./press.mjs";
import { adBrand, adFooter, adScript, adStyle } from "./adPage.mjs";
import { startCta, startQuote, startScreens } from "./start.mjs";

export const BLOCKS = {
  "charter-claim": charterClaim,
  pricing,
  faq,
  testimonials,
  support,
  "hero-cta": heroCta,
  "ios-coming": iosComing,
  "start-free": startFree,
  "home-screens": homeScreens,
  "nav-cta": navCta,
  "charter-ios": charterIos,
  "head-ios": headIos,
  "press-ios": pressIos,
  "start-cta": startCta,
  "start-quote": startQuote,
  "start-screens": startScreens,
  "ad-style": adStyle,
  "ad-brand": adBrand,
  "ad-footer": adFooter,
  "ad-script": adScript,
};
