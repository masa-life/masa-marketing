// Items 10 and 13: under Charter's "Create your account", once the app is
// live. Charter is still bought on the web only; the badge is a download
// link for the app, never a way to buy Charter.
import { indent } from "../html.mjs";
import { badge } from "./appstore.mjs";

export const charterIos = {
  render(cfg, { pad }) {
    if (!cfg.IOS_LIVE) return "";
    return indent(
      `<div style="margin-top:18px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center;">
  ${badge(cfg, "site_charter", "store-link", 40)}
</div>`,
      pad,
    );
  },
};
