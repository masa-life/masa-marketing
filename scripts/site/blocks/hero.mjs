// The hero's call to action, and the same button further down the page.
//
// Before launch (IOS_LIVE false): one "Start free" button, web sign-up, and on
// wider screens a "See the app" link to the screens below. The iPhone line is
// its own block, iosComing, under the trust line; the switch removes it.
//
// After launch (item 11): the badge, web sign-up and a QR code are all in the
// HTML, and headIos.mjs decides which show: iPhone leads with the badge and
// keeps web sign-up as a secondary link; desktop keeps web sign-up first with
// the QR code beside it; Android and everything else get web sign-up only.
// With JavaScript off, the badge and web sign-up both show.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { appStoreLink } from "../appstore.mjs";
import { esc, indent } from "../html.mjs";
import { SIGNUP } from "../signup.mjs";
import { badge } from "./appstore.mjs";

export const QR = "assets/app-store-qr.svg";

const seeTheApp = `<a class="more hero-see" href="#screens">See the app <span aria-hidden="true">→</span></a>`;

function beforeLaunch() {
  return `<div class="hero-actions">
  <a href="${SIGNUP}" class="cta btn">Start free</a>
  ${seeTheApp}
</div>`;
}

function afterLaunch(cfg) {
  return `<div class="hero-actions">
  ${badge(cfg, "site_hero", "hero-badge", 52)}
  <a href="${SIGNUP}" class="cta btn hero-signup">Start free</a>
  ${seeTheApp}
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

// The same button under "What's free, for good" and in the closing block: the
// hero's, without the "See the app" link and the QR code.
export const startFree = {
  render(cfg, { pad }) {
    const start = `<a href="${SIGNUP}" class="cta btn${cfg.IOS_LIVE ? " hero-signup" : ""}">Start free</a>`;
    if (!cfg.IOS_LIVE) return indent(start, pad);
    return indent(`<div class="hero-actions">\n  ${badge(cfg, "site_hero", "hero-badge", 52)}\n  ${start}\n</div>`, pad);
  },
};

// The iPhone line, under the hero's trust line. Writes nothing once IOS_LIVE
// is on, or if iosLaunchDate is cleared because the date slipped. "Your account
// comes with you": Jerry confirmed that a web account signs in to the iPhone
// app with nothing to migrate (told to us by Bella, 25 Dec 2026).
export const iosComing = {
  render(cfg, { pad }) {
    if (cfg.IOS_LIVE || !cfg.iosLaunchDate) return "";
    return indent(`<p class="ios-coming"><svg aria-hidden="true" width="14" height="20" viewBox="0 0 18 26" fill="none" stroke="#4A4E5A" stroke-width="1.8"><rect x="1.5" y="1.5" width="15" height="23" rx="3.5"/><path d="M7 20.5h4" stroke-linecap="round"/></svg><span><strong>On iPhone ${esc(cfg.iosLaunchDate)}.</strong> Start on the web today, and your account comes with you.</span></p>`, pad);
  },
};
