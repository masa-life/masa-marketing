// The hero's call to action.
//
// Before launch (IOS_LIVE false): web sign-up, "See what Masa offers", and
// the "Coming to iPhone" line (item 8). The switch removes that line (item 15).
//
// After launch (item 11): the badge, web sign-up, "See what Masa offers" and
// a QR code are all in the HTML, and headIos.mjs decides which show:
// iPhone leads with the badge and keeps web sign-up as a secondary link;
// desktop keeps web sign-up first with the QR code beside it; Android and
// everything else get web sign-up only. With JavaScript off, the badge and
// web sign-up both show.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { appStoreLink } from "../appstore.mjs";
import { esc, indent } from "../html.mjs";
import { badge } from "./appstore.mjs";

export const QR = "assets/app-store-qr.svg";

const SIGNUP = "https://app.masa.life/login?mode=signup";

function beforeLaunch(cfg) {
  return `<div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center;">
  <a href="${SIGNUP}" class="cta" style="font-size:15px; font-weight:500; color:#FAF8F5; background:#4A4E5A; padding:14px 28px; border-radius:26px;">Create your free account</a>
  <a href="#offerings" style="font-size:15px; font-weight:500; color:#4A4E5A; border:1px solid #4A4E5A; padding:14px 28px; border-radius:26px;">See what Masa offers</a>
</div>${cfg.iosLaunchDate ? `\n<p style="font-size:14px; font-weight:500; color:#4A4E5A; margin:18px 0 0;">Coming to iPhone on ${esc(cfg.iosLaunchDate)}.</p>` : ""}`;
}

function afterLaunch(cfg) {
  return `<div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center;">
  ${badge(cfg, "site_hero", "hero-badge", 52)}
  <a href="${SIGNUP}" class="cta hero-signup" style="font-size:15px; font-weight:500; color:#FAF8F5; background:#4A4E5A; padding:14px 28px; border-radius:26px;">Create your free account</a>
  <a href="#offerings" style="font-size:15px; font-weight:500; color:#4A4E5A; border:1px solid #4A4E5A; padding:14px 28px; border-radius:26px;">See what Masa offers</a>
  <figure class="store-qr" style="margin:0; align-items:center; gap:12px;">
    <img src="/${QR}" alt="QR code that opens Masa on the App Store" width="88" height="88" decoding="async" />
    <figcaption style="font-size:13px; color:#4A4E5A; max-width:150px; line-height:1.4;">Scan with your iPhone camera to get Masa.</figcaption>
  </figure>
</div>`;
}

export const heroCta = {
  render(cfg, { pad }) {
    return indent(cfg.IOS_LIVE ? afterLaunch(cfg) : beforeLaunch(cfg), pad);
  },
  // The QR code is a file made by scripts/site/make-qr.py; it records the
  // link it encodes, which has to be today's site_qr link.
  launchProblems(cfg, root) {
    const path = join(root, QR);
    if (!existsSync(path)) return [`${QR} is missing: run scripts/site/make-qr.py`];
    let want;
    try {
      want = appStoreLink(cfg, "site_qr");
    } catch {
      return [];
    }
    const got = /data-url="([^"]*)"/.exec(readFileSync(path, "utf8"));
    return got && got[1].replace(/&amp;/g, "&") === want ? [] : [`${QR} does not encode ${want}: run scripts/site/make-qr.py again`];
  },
};
