// Item 10: the App Store badge and links. Apple's official "Download on the
// App Store" badge, self-hosted at assets/app-store-badge.svg (downloaded
// from Apple's Marketing Resources, never hotlinked). Every link comes from
// appStoreLink(), with its campaign token.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { appStoreLink } from "../appstore.mjs";
import { indent } from "../html.mjs";

export const BADGE = "assets/app-store-badge.svg";
export const BADGE_ALT = "Download Masa on the App Store";

export function badge(cfg, ct, cls, height = 48) {
  const width = Math.round((height * 120) / 40);
  return `<a class="${cls}" href="${appStoreLink(cfg, ct)}" style="display:inline-block; line-height:0;"><img src="/${BADGE}" alt="${BADGE_ALT}" width="${width}" height="${height}" decoding="async" /></a>`;
}

export const navCta = {
  render(cfg, { pad }) {
    const open = `<a href="https://app.masa.life" class="cta" style="font-size:14px; font-weight:500; color:#FAF8F5; background:#4A4E5A; padding:10px 20px; border-radius:24px;">Open Masa</a>`;
    if (!cfg.IOS_LIVE) return indent(open, pad);
    const get = `<a class="store-link nav-get-app" href="${appStoreLink(cfg, "site_nav")}" style="font-size:14px; font-weight:500; color:#4A4E5A; border:1px solid #4A4E5A; padding:9px 19px; border-radius:24px;">Get the app</a>`;
    return indent(`${get}\n${open}`, pad);
  },
  launchProblems(cfg, root) {
    const out = [];
    try {
      appStoreLink(cfg, "site_hero");
    } catch (e) {
      out.push(e.message);
    }
    if (!existsSync(join(root, BADGE))) out.push(`${BADGE} is missing: add Apple's official badge`);
    return out;
  },
};
