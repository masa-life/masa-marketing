// The button and the screens on the pages ads and flyers link to (/treatment and
// /trying, AD_PAGES in adPage.mjs): one button, twice.
//
// Before launch (IOS_LIVE false) both are web sign-up. After launch the badge,
// "Start free" and the web link are all in the HTML and headIos.mjs decides
// which show: iPhone gets the badge with the web link under it; everything else
// gets "Start free". With JavaScript off, the badge and "Start free" both show.
//
// Links marked data-signup get the visitor's utm_source and utm_campaign from
// the script in adPage.mjs.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { esc, indent } from "../html.mjs";
import { SIGNUP } from "../signup.mjs";
import { AD_PAGES } from "./adPage.mjs";
import { badge } from "./appstore.mjs";

const startFree = `<a class="cta start-signup" href="${SIGNUP}" data-signup>Start free</a>`;

export const startCta = {
  render(cfg, { pad, page }) {
    if (!cfg.IOS_LIVE) return indent(startFree, pad);
    return indent(
      `${badge(cfg, AD_PAGES[page].campaign, "start-badge", 56)}
${startFree}
<a class="start-web" href="${SIGNUP}" data-signup>Or create your free account on the web</a>`,
      pad,
    );
  },
};

// One member's words, from the same testimonials entry the home page reads:
// `quote` in the page's section names the entry, and `short` is the opening of
// its full quote (we may shorten a story, never reword it). Hide the entry and
// it leaves both pages. Only the name shows here: the stage after the dot
// ("Resting") may confuse someone who has not met Masa yet (Bella, 28 Dec 2026).
export const startQuote = {
  render(cfg, { pad, page }) {
    const { key } = AD_PAGES[page];
    const id = cfg[key].quote;
    if (!id) return "";
    const t = cfg.testimonials.find((x) => x.id === id);
    if (!t) throw new Error(`${key}.quote names "${id}", which is not in testimonials`);
    if (t.visible !== true) return "";
    if (!t.short || !t.quote.startsWith(t.short)) throw new Error(`${id} needs a "short" that opens its full quote, word for word`);
    return indent(
      `<figure class="quote">
  <blockquote>“${esc(t.short)}”</blockquote>
  <figcaption>${esc(t.caption.split(" · ")[0])}</figcaption>
</figure>`,
      pad,
    );
  },
};

// The app screens, from the page's own section of site.config.json. One with no file yet
// is left out, so the page never shows a broken image or a caption on its own.
// A plain file name is in the page's own folder; one with a folder, such as
// "home/meds.webp", is under assets/, to reuse another page's image by path.
export const startScreens = {
  render(cfg, { pad, page, root }) {
    const { key } = AD_PAGES[page];
    const ready = cfg[key].screens.filter((s) => s.file);
    if (!ready.length) return "";
    const figures = ready.map((s) => {
      const src = s.file.includes("/") ? `assets/${s.file}` : `assets/${key}/${s.file}`;
      if (!existsSync(join(root, src))) throw new Error(`${src} is listed in ${key}.screens but is missing`);
      if (!s.caption || !s.alt || !s.width || !s.height) throw new Error(`${src} needs caption, alt, width and height in ${key}.screens`);
      return `  <figure>
    <img src="/${src}" alt="${esc(s.alt)}" width="${s.width}" height="${s.height}" loading="lazy" decoding="async" />
    <figcaption>${esc(s.caption)}</figcaption>
  </figure>`;
    });
    return indent(`<div class="screens">\n${figures.join("\n")}\n</div>`, pad);
  },
};
