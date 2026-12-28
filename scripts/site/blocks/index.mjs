// Every block a page can name in <!-- render:NAME -->.
import { faq } from "./faq.mjs";
import { testimonials } from "./testimonials.mjs";
import { support } from "./support.mjs";
import { startFree, heroCta, iosComing } from "./hero.mjs";
import { homeScreens } from "./home.mjs";
import { navCta } from "./appstore.mjs";
import { headIos } from "./headIos.mjs";
import { pressIos } from "./press.mjs";
import { adBrand, adFooter, adScript, adStyle, homeScript } from "./adPage.mjs";
import { startCta, startQuote, startScreens } from "./start.mjs";

export const BLOCKS = {
  faq,
  testimonials,
  support,
  "hero-cta": heroCta,
  "ios-coming": iosComing,
  "start-free": startFree,
  "home-screens": homeScreens,
  "nav-cta": navCta,
  "head-ios": headIos,
  "press-ios": pressIos,
  "start-cta": startCta,
  "start-quote": startQuote,
  "start-screens": startScreens,
  "ad-style": adStyle,
  "ad-brand": adBrand,
  "ad-footer": adFooter,
  "ad-script": adScript,
  "home-script": homeScript,
};
