// masa.life/start, the page ads and flyers link to: one button, twice.
//
// Before launch (IOS_LIVE false) both are web sign-up. After launch the badge,
// "Start free" and the web link are all in the HTML and headIos.mjs decides
// which show: iPhone gets the badge with the web link under it; everything else
// gets "Start free". With JavaScript off, the badge and "Start free" both show.
//
// Links marked data-signup get the visitor's utm_source and utm_campaign from
// the script in start.html.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { esc, indent } from "../html.mjs";
import { SIGNUP } from "../signup.mjs";
import { badge } from "./appstore.mjs";

const startFree = `<a class="cta start-signup" href="${SIGNUP}" data-signup>Start free</a>`;

export const startCta = {
  render(cfg, { pad }) {
    if (!cfg.IOS_LIVE) return indent(startFree, pad);
    return indent(
      `${badge(cfg, "start_page", "start-badge", 56)}
${startFree}
<a class="start-web" href="${SIGNUP}" data-signup>Or create your free account on the web</a>`,
      pad,
    );
  },
};

// The app screens, from start.screens in site.config.json. One with no file yet
// is left out, so the page never shows a broken image or a caption on its own.
export const startScreens = {
  render(cfg, { pad, root }) {
    const ready = cfg.start.screens.filter((s) => s.file);
    if (!ready.length) return "";
    const figures = ready.map((s) => {
      const src = `assets/start/${s.file}`;
      if (!existsSync(join(root, src))) throw new Error(`${src} is listed in start.screens but is missing`);
      if (!s.caption || !s.alt || !s.width || !s.height) throw new Error(`${src} needs caption, alt, width and height in start.screens`);
      return `  <figure>
    <img src="/${src}" alt="${esc(s.alt)}" width="${s.width}" height="${s.height}" loading="lazy" decoding="async" />
    <figcaption>${esc(s.caption)}</figcaption>
  </figure>`;
    });
    return indent(`<div class="screens">\n${figures.join("\n")}\n</div>`, pad);
  },
};
