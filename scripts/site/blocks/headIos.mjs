// Items 11 and 12, in each page's <head> once the app is live: the Smart App
// Banner meta on every page, and on the homepage the device rules for the
// hero. The script runs before the body paints, so nothing jumps.
// Without JavaScript, html has no data-device: the badge and web sign-up
// both show, and the QR code (desktop only) stays hidden.
// Below 900px "Get the app" leaves the nav: beside the links, "Sign in" and
// "Start free" it would wrap the sticky header onto a second row, and the hero
// badge and Smart App Banner are already there.
//
// The ad pages (/treatment and /trying) have the same device script with their own
// rules, and no banner: it would push the page's one button down, and its
// installs would not count under the page's own campaign.
import { masaDevice } from "../device.mjs";
import { indent } from "../html.mjs";
import { AD_PAGES } from "./adPage.mjs";

const CSS = `.store-qr { display: none; }
html[data-device="desktop"] .store-qr { display: flex; }
html[data-device="desktop"] .hero-badge, html[data-device="other"] .hero-badge, html[data-device="other"] .store-link { display: none !important; }
html[data-device="ios"] .hero-signup { background: transparent !important; color: #4A4E5A !important; border: 1px solid #4A4E5A; }
@media (max-width: 900px) { .nav-get-app { display: none !important; } }`;

const AD_CSS = `.start-web { display: none; }
html[data-device="ios"] .start-web { display: inline-flex; }
html[data-device="ios"] .start-signup { display: none; }
html[data-device="desktop"] .start-badge, html[data-device="other"] .start-badge { display: none !important; }`;

function deviceHead(cfg, css) {
  const script = `(function () { var d = (${masaDevice.toString()})(navigator.userAgent || "", navigator.maxTouchPoints || 0, ${cfg.ipadSupported === true}); document.documentElement.setAttribute("data-device", d); })();`;
  return `<style>\n${indent(css, "  ")}\n</style>\n<script>${script}</script>`;
}

export const headIos = {
  render(cfg, { pad, page }) {
    if (!cfg.IOS_LIVE) return "";
    if (AD_PAGES[page]) return indent(deviceHead(cfg, AD_CSS), pad);
    const meta = `<meta name="apple-itunes-app" content="app-id=${cfg.appStore.appId}" />`;
    if (page !== "index.html") return indent(meta, pad);
    return indent(`${meta}\n${deviceHead(cfg, CSS)}`, pad);
  },
};
