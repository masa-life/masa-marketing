// Item 2 and item 13: where Charter is claimed. Charter is bought on the web
// only, never through the App Store; once the iPhone app is live the line
// says it carries over there.
import { indent } from "../html.mjs";

export const charterClaim = {
  render(cfg, { pad }) {
    const iphone = cfg.IOS_LIVE ? " It works in the iPhone app too." : "";
    return indent(
      `<p style="font-size:13px; color:rgba(250,248,245,0.75); margin:0 0 28px;">Charter membership is available on the web at app.masa.life for the first 500 members.${iphone}</p>`,
      pad,
    );
  },
};
