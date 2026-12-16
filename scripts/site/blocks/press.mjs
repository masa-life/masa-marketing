// Item 14: the app on masa.life/press, once it is live. The app icon (1024
// and 512 PNG), 3 to 5 iPhone screenshots from the App Store set, the App
// Store link (ct=site_press) and a launch note Bella writes. No founder photo.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { appStoreLink } from "../appstore.mjs";
import { esc, indent } from "../html.mjs";

const ICONS = [1024, 512];

export const pressIos = {
  render(cfg, { pad }) {
    if (!cfg.IOS_LIVE) return "";
    const icons = ICONS.map(
      (n) => `<a class="pill" href="/assets/press/masa-app-icon-${n}.png" download="masa-app-icon-${n}.png">App icon, ${n} PNG ↓</a>`,
    ).join("\n      ");
    const shots = cfg.press.screenshots
      .map(
        (s) => `  <figure class="asset">
    <div class="asset-art"><img src="/assets/press/${esc(s.file)}" alt="${esc(s.alt)}" width="390" height="844" decoding="async" /></div>
    <figcaption>
      <p>${esc(s.alt)}</p>
      <a class="pill" href="/assets/press/${esc(s.file)}" download="${esc(s.file)}">Download PNG ↓</a>
    </figcaption>
  </figure>`,
      )
      .join("\n");
    return indent(
      `<section id="app">
  <div class="section-head">
    <div>
      <p class="eyebrow">Now on iPhone</p>
      <h2>Masa on the App Store</h2>
    </div>
    <div>
      <p>${esc(cfg.press.launchNote)}</p>
      <p><a class="pill primary" href="${appStoreLink(cfg, "site_press")}">View Masa on the App Store ↗</a></p>
      <p style="display:flex; gap:12px; flex-wrap:wrap;">
      <img src="/assets/press/masa-app-icon-512.png" alt="The Masa app icon" width="96" height="96" decoding="async" style="border-radius:22px;" />
      ${icons}
      </p>
    </div>
  </div>
  <div class="assets">
${shots}
  </div>
</section>`,
      pad,
    );
  },
  launchProblems(cfg, root) {
    const out = [];
    if (!cfg.press.launchNote) out.push("press.launchNote is not written yet");
    const n = cfg.press.screenshots.length;
    if (n < 3 || n > 5) out.push(`press.screenshots needs 3 to 5 iPhone screenshots, has ${n}`);
    for (const s of cfg.press.screenshots) {
      if (!s.alt) out.push(`press screenshot ${s.file} has no alt text`);
      if (!existsSync(join(root, "assets", "press", s.file))) out.push(`assets/press/${s.file} is missing`);
    }
    for (const n of ICONS) if (!existsSync(join(root, "assets", "press", `masa-app-icon-${n}.png`))) out.push(`assets/press/masa-app-icon-${n}.png is missing`);
    return out;
  },
};
