// The hero's call to action.
//
// Before launch (IOS_LIVE false): web sign-up and "See what Masa offers".
// The "Coming to iPhone" line (item 8) is its own block, iosComing, above the
// headline so it is seen first on a phone; the switch removes it (item 15).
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
</div>`;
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

// "Coming to iPhone on January 15.", above the hero headline. Writes nothing
// once IOS_LIVE is on, or if iosLaunchDate is cleared because the date slipped.
export const iosComing = {
  render(cfg, { pad }) {
    if (cfg.IOS_LIVE || !cfg.iosLaunchDate) return "";
    return indent(`<p class="ios-coming" style="display:inline-flex; align-items:center; gap:12px; margin:0 0 28px; padding:10px 20px 10px 16px; background:#F3EFEA; border:1px solid #D9D2C7; border-radius:999px; font-size:clamp(17px,1.8vw,20px); font-weight:600; line-height:1.3; color:#2f323b;"><svg aria-hidden="true" width="18" height="26" viewBox="0 0 18 26" fill="none" stroke="#4A4E5A" stroke-width="1.8" style="flex:none;"><rect x="1.5" y="1.5" width="15" height="23" rx="3.5"/><path d="M7 20.5h4" stroke-linecap="round"/></svg><span>Coming to iPhone <span style="white-space:nowrap;">on ${esc(cfg.iosLaunchDate)}.</span></span></p>`, pad);
  },
};
