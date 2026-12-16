// node --test scripts/site/
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appStoreLink, allowedCampaigns } from "./appstore.mjs";
import { ROOT, loadConfig, renderAll, renderPage } from "./render.mjs";
import { BLOCKS } from "./blocks/index.mjs";

const cfg = loadConfig();
const page = (name) => readFileSync(join(ROOT, name), "utf8");
const withCfg = (patch) => ({ ...structuredClone(cfg), ...patch });

test("the committed pages are what site.config.json renders", () => {
  for (const [name, p] of Object.entries(renderAll(cfg))) {
    assert.equal(p.after, p.before, `${name} is out of date: run node scripts/site/render.mjs`);
  }
});

test("an unknown block name fails instead of passing through", () => {
  assert.throws(() => renderPage("<!-- render:nope -->\n<!-- /render:nope -->", cfg, "x.html"), /unknown block/);
});

test("Charter is claimed on the web, and never points at the App Store", () => {
  const off = BLOCKS["charter-claim"].render(withCfg({ IOS_LIVE: false }), { pad: "" });
  assert.match(off, /claimed on the web at app\.masa\.life while seats remain\.<\/p>/);
  assert.doesNotMatch(off, /iPhone|inside the app|plan screen/);
  const on = BLOCKS["charter-claim"].render(withCfg({ IOS_LIVE: true }), { pad: "" });
  assert.match(on, /It works in the iPhone app too\./);
  assert.doesNotMatch(page("index.html"), /Charter is claimed inside the app/);
});

test("the pricing section shows each web price from the config, with no Offer markup", () => {
  const html = page("index.html");
  for (const s of ["$12.99", "or $140/yr", "14-day free trial.", "$19.99", "or $215/yr", "Includes Guide.", "+$9.99", "or +$107/yr", "For Core and Pro.", "$299", "First 500 members.", 'href="#charter"']) {
    assert.ok(html.includes(s), `missing ${s}`);
  }
  assert.ok(html.indexOf('id="offerings"') < html.indexOf('id="pricing"'));
  assert.ok(html.indexOf('id="pricing"') < html.indexOf('id="charter"'));
  assert.doesNotMatch(html, /"@type":\s*"Offer"/);
  assert.doesNotMatch(html.slice(html.indexOf('id="pricing"'), html.indexOf("MEMBER VOICES")), /Your data stays/);
});

test("the pricing note renders only once it is set", () => {
  const off = BLOCKS.pricing.render(withCfg({ pricing: { ...cfg.pricing, note: null } }), { pad: "" });
  const on = BLOCKS.pricing.render(withCfg({ pricing: { ...cfg.pricing, note: "Note <here>" } }), { pad: "" });
  assert.ok(!off.includes("Note"));
  assert.ok(on.includes("Note &lt;here&gt;"));
});

test("testimonials: all three show by default, a hidden one is not in the HTML, none hides the section", () => {
  assert.equal(cfg.testimonials.length, 3);
  assert.ok(cfg.testimonials.every((t) => t.visible === true));
  const t = structuredClone(cfg.testimonials);
  t[0].visible = false;
  const some = BLOCKS.testimonials.render(withCfg({ testimonials: t }), { pad: "" });
  assert.ok(!some.includes("virtual companion"));
  assert.ok(some.includes("verses, emotion check-ins"));
  const none = BLOCKS.testimonials.render(withCfg({ testimonials: t.map((x) => ({ ...x, visible: false })) }), { pad: "" });
  assert.equal(none, "");
  // Anything but true hides it, so a typo fails closed.
  t[1].visible = "yes";
  assert.ok(!BLOCKS.testimonials.render(withCfg({ testimonials: t }), { pad: "" }).includes("verses"));
});

test("support page: links to Help, leaves out what is unconfirmed, never a US-only number", async () => {
  const { US_ONLY_NUMBER } = await import("./blocks/support.mjs");
  const html = page("support.html");
  assert.ok(html.includes('href="https://app.masa.life/help"'));
  const full = BLOCKS.support.render(
    withCfg({ support: { email: "x@masa.life", hours: "Mon", crisis: { heading: "H", paragraphs: ["Call your local emergency number."] } } }),
    { pad: "" },
  );
  assert.ok(full.includes('mailto:x@masa.life') && full.includes("support hours, Mon.") && full.includes("local emergency number"));
  const bare = BLOCKS.support.render(withCfg({ support: { email: null, hours: null, crisis: null } }), { pad: "" });
  assert.ok(!bare.includes("mailto:") && !bare.includes("crisis"));
  if (cfg.support.crisis) {
    const text = [cfg.support.crisis.heading, ...cfg.support.crisis.paragraphs].join(" ");
    assert.doesNotMatch(text, US_ONLY_NUMBER);
    assert.match(text, /local emergency number/);
  }
});

test("every page's footer links to /support", () => {
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html"]) {
    const footer = page(name).split("<footer")[1];
    assert.ok(footer && footer.includes('href="/support"'), name);
  }
  assert.match(readFileSync(join(ROOT, ".assetsignore"), "utf8"), /^!\/support\.html$/m);
  assert.match(readFileSync(join(ROOT, "sitemap.xml"), "utf8"), /<loc>https:\/\/masa\.life\/support<\/loc>/);
});

test("before launch the hero says it is coming to iPhone, with no badge and no Google Play", () => {
  const off = BLOCKS["hero-cta"].render(withCfg({ IOS_LIVE: false }), { pad: "" });
  assert.match(off, /Coming to iPhone on January 15\./);
  assert.match(off, /Create your free account/);
  assert.doesNotMatch(off, /apps\.apple\.com|Google Play|app-store-badge/);
  assert.match(page("index.html"), /Coming to iPhone on January 15\./);
});

// Item 9: with the switch off, no page carries anything from Batch 2.
const IOS_MARKS = [/apps\.apple\.com/, /apple-itunes-app/, /app-store-badge/, /app-store-qr/, /Get the app/, /Already have the iPhone app/, /data-device/];
test("IOS_LIVE is false, and no page carries a badge, banner meta, QR or App Store link", () => {
  assert.equal(cfg.IOS_LIVE, false);
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html"]) {
    for (const mark of IOS_MARKS) assert.doesNotMatch(page(name), mark, `${name} has ${mark}`);
  }
});

// A copy of the site with IOS_LIVE on and stand-in launch files, so the
// launch-day render can be tested before Jerry has the real values.
function liveFixture(patch = {}) {
  const root = mkdtempSync(join(tmpdir(), "masa-live-"));
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html"]) {
    cpSync(join(ROOT, name), join(root, name));
  }
  mkdirSync(join(root, "assets", "press"), { recursive: true });
  const live = withCfg({ IOS_LIVE: true, ...patch });
  live.appStore = { ...live.appStore, appId: "1234567890", providerToken: "118000", ...(patch.appStore || {}) };
  live.press = { ...(live.press || {}), screenshots: ["s1.png", "s2.png", "s3.png"], launchNote: "Masa is on iPhone.", ...(patch.press || {}) };
  writeFileSync(join(root, "assets", "app-store-badge.svg"), "<svg/>");
  writeFileSync(join(root, "assets", "app-store-qr.svg"), `<svg data-url="${appStoreLink(live, "site_qr")}"/>`);
  for (const f of live.press.screenshots) writeFileSync(join(root, "assets", "press", f), "png");
  for (const f of ["masa-app-icon-1024.png", "masa-app-icon-512.png"]) writeFileSync(join(root, "assets", "press", f), "png");
  return { live, root, pages: renderAll(live, root) };
}

test("every App Store link carries a campaign from the allowed list", () => {
  const live = liveFixture().live;
  for (const ct of allowedCampaigns(live)) {
    assert.equal(appStoreLink(live, ct), `https://apps.apple.com/app/id1234567890?pt=118000&ct=${ct}`);
  }
  assert.throws(() => appStoreLink(live, "site_footer"), /not on the allowed list/);
  assert.throws(() => appStoreLink(live, ""), /not on the allowed list/);
  assert.throws(() => appStoreLink({ ...live, appStore: { ...live.appStore, appId: "" } }, "site_hero"), /appId/);
  assert.throws(() => appStoreLink({ ...live, appStore: { ...live.appStore, providerToken: "a&b" } }, "site_hero"), /providerToken/);
  const { pages } = liveFixture();
  for (const [name, p] of Object.entries(pages)) {
    for (const m of p.after.matchAll(/https:\/\/apps\.apple\.com[^"'\s<]*/g)) {
      const ct = new URL(m[0].replace(/&amp;/g, "&")).searchParams.get("ct");
      assert.ok(allowedCampaigns(live).includes(ct), `${name}: ${m[0]}`);
    }
  }
});

test("with IOS_LIVE on: Get the app in the nav, and a badge under Charter's web sign-up", () => {
  const html = liveFixture().pages["index.html"].after;
  assert.match(html, /class="store-link" href="https:\/\/apps\.apple\.com\/app\/id1234567890\?pt=118000&ct=site_nav"[^>]*>Get the app</);
  assert.match(html, /ct=site_charter"[^>]*><img src="\/assets\/app-store-badge\.svg" alt="Download Masa on the App Store"/);
  // Charter is still bought on the web: its purchase CTA never points at the store.
  assert.match(html, /href="https:\/\/app\.masa\.life\/login\?mode=signup"[^>]*>Create your account</);
});

test("IOS_LIVE on refuses to render without the app ID, provider token or badge", () => {
  const root = mkdtempSync(join(tmpdir(), "masa-live-"));
  cpSync(join(ROOT, "index.html"), join(root, "index.html"));
  assert.throws(() => renderAll(withCfg({ IOS_LIVE: true }), root), /appId[\s\S]*app-store-badge\.svg is missing/);
});
