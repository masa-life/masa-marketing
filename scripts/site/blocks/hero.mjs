// The hero's call to action.
//
// Before launch (IOS_LIVE false): web sign-up, "See what Masa offers", and
// the "Coming to iPhone" line (item 8). The switch removes that line (item 15).
import { esc, indent } from "../html.mjs";

const SIGNUP = "https://app.masa.life/login?mode=signup";

function beforeLaunch(cfg) {
  return `<div style="display:flex; gap:14px; flex-wrap:wrap; align-items:center;">
  <a href="${SIGNUP}" class="cta" style="font-size:15px; font-weight:500; color:#FAF8F5; background:#4A4E5A; padding:14px 28px; border-radius:26px;">Create your free account</a>
  <a href="#offerings" style="font-size:15px; font-weight:500; color:#4A4E5A; border:1px solid #4A4E5A; padding:14px 28px; border-radius:26px;">See what Masa offers</a>
</div>
<p style="font-size:14px; font-weight:500; color:#4A4E5A; margin:18px 0 0;">Coming to iPhone on ${esc(cfg.iosLaunchDate)}.</p>`;
}

export const heroCta = {
  render(cfg, { pad }) {
    return indent(beforeLaunch(cfg), pad);
  },
};
