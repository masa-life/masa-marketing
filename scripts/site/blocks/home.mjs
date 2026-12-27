// The home page's row of app screens, from home.screens in site.config.json.
// Same shape as start.screens, but `file` is a path under assets/, because the
// row reuses the ad pages' images instead of copying them. A screen with no
// file yet is left out, so the page never shows a broken image. Every image
// is a whole phone, 780 x 1693, so the row lines up without cropping. `stage`
// is optional: the life stage, as a small label above the caption.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { esc, indent } from "../html.mjs";

export const homeScreens = {
  render(cfg, { pad, root }) {
    const ready = cfg.home.screens.filter((s) => s.file);
    if (!ready.length) return "";
    const figures = ready.map((s) => {
      const src = `assets/${s.file}`;
      if (!existsSync(join(root, src))) throw new Error(`${src} is listed in home.screens but is missing`);
      if (!s.caption || !s.alt || !s.width || !s.height) throw new Error(`${src} needs caption, alt, width and height in home.screens`);
      const stage = s.stage ? `<span class="screen-stage">${esc(s.stage)}</span>` : "";
      return `      <figure>
        <img src="/${src}" alt="${esc(s.alt)}" width="${s.width}" height="${s.height}" loading="lazy" decoding="async" />
        <figcaption>${stage}${esc(s.caption)}</figcaption>
      </figure>`;
    });
    return indent(
      `<div id="screens" class="band">
  <div class="block">
    <h2>See it before you sign up</h2>
    <p class="screens-sub">The same account, from your first cycle to whatever comes next.</p>
    <div class="screen-row" role="region" aria-label="App screens" tabindex="0">
${figures.join("\n")}
    </div>
  </div>
</div>`,
      pad,
    );
  },
};
