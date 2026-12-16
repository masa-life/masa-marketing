// Items 11 and 12, in each page's <head> once the app is live: the Smart App
// Banner meta on every page, and on the homepage the device rules for the
// hero. The script runs before the body paints, so nothing jumps.
// Without JavaScript, html has no data-device: the badge and web sign-up
// both show, and the QR code (desktop only) stays hidden.
// On a phone-width screen "Get the app" leaves the nav: beside "Open Masa"
// it wrapped the sticky header onto a second row, and the hero badge and
// Smart App Banner are already there.
import { masaDevice } from "../device.mjs";
import { indent } from "../html.mjs";

const CSS = `.store-qr { display: none; }
html[data-device="desktop"] .store-qr { display: flex; }
html[data-device="desktop"] .hero-badge, html[data-device="other"] .hero-badge, html[data-device="other"] .store-link { display: none !important; }
html[data-device="ios"] .hero-signup { background: transparent !important; color: #4A4E5A !important; border: 1px solid #4A4E5A; }
@media (max-width: 520px) { .nav-get-app { display: none !important; } }`;

export const headIos = {
  render(cfg, { pad, page }) {
    if (!cfg.IOS_LIVE) return "";
    const meta = `<meta name="apple-itunes-app" content="app-id=${cfg.appStore.appId}" />`;
    if (page !== "index.html") return indent(meta, pad);
    const script = `(function () { var d = (${masaDevice.toString()})(navigator.userAgent || "", navigator.maxTouchPoints || 0, ${cfg.ipadSupported === true}); document.documentElement.setAttribute("data-device", d); })();`;
    return indent(`${meta}\n<style>\n${indent(CSS, "  ")}\n</style>\n<script>${script}</script>`, pad);
  },
};
