// node --test scripts/site/
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appStoreLink, allowedCampaigns } from "./appstore.mjs";
import { ROOT, loadConfig, renderAll, renderPage } from "./render.mjs";
import { BLOCKS } from "./blocks/index.mjs";
import { AD_PAGES } from "./blocks/adPage.mjs";
import { yearlySaving } from "./blocks/pricing.mjs";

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

test("Charter is available on the web, and never points at the App Store", () => {
  const off = BLOCKS["charter-claim"].render(withCfg({ IOS_LIVE: false }), { pad: "" });
  assert.match(off, /available on the web at app\.masa\.life for the first 500 members\.<\/p>/);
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
  for (const [a, b] of [["free", "pricing"], ["offerings", "pricing"], ["story", "pricing"]]) assert.ok(html.indexOf(`id="${a}"`) < html.indexOf(`id="${b}"`), `${a} comes before ${b}`);
  assert.ok(html.indexOf('id="pricing"') < html.indexOf('id="charter"'));
  assert.doesNotMatch(html, /"@type":\s*"Offer"/);
  assert.doesNotMatch(html.slice(html.indexOf('id="pricing"'), html.indexOf("MEMBER VOICES")), /Your data stays/);
});

test("on a phone each plan is a row, and nothing is hidden", () => {
  const html = page("index.html");
  const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
  const phone = css.slice(css.lastIndexOf("@media (max-width: 640px)"));
  assert.match(phone, /\.plan \{ display: grid; grid-template-columns: minmax\(0, 1fr\) auto;/);
  assert.match(phone, /\.plan \.plan-price \{ grid-column: 2;/);
  assert.match(phone, /\.plan \.plan-alt \{ grid-column: 2;/);
  assert.match(phone, /\.plan \.plan-detail \{ grid-column: 1;/);
  for (const rule of css.match(/[^{}]*\{[^{}]*\}/g)) if (/\.plan|#pricing/.test(rule.split("{")[0])) assert.doesNotMatch(rule, /display: none|visibility: hidden/, rule);
  // Every value a plan has in the config is in its row.
  const rows = html.slice(html.indexOf('<ul class="plans">')).split('<li class="plan">').slice(1);
  cfg.pricing.plans.forEach((p, i) => {
    for (const k of ["name", "price", "per", "detail", "about", "linkText"]) if (p[k]) assert.ok(rows[i].includes(`>${p[k]}<`), `${p.id} ${k}`);
    if (p.alt) assert.ok(rows[i].includes(`>${p.alt} <`), `${p.id} alt`);
  });
});

test("the pricing note renders only once it is set, and only once the iPhone app is live", () => {
  const off = BLOCKS.pricing.render(withCfg({ IOS_LIVE: true, pricing: { ...cfg.pricing, note: null } }), { pad: "" });
  const on = BLOCKS.pricing.render(withCfg({ IOS_LIVE: true, pricing: { ...cfg.pricing, note: "Note <here>" } }), { pad: "" });
  const early = BLOCKS.pricing.render(withCfg({ IOS_LIVE: false, pricing: { ...cfg.pricing, note: "Note" } }), { pad: "" });
  assert.ok(!off.includes("Note"));
  assert.ok(on.includes("Note &lt;here&gt;"));
  assert.ok(!early.includes("Note"));
  // Guide and Core cost the same on iPhone (masa-app pricing.md), so the note names only Pro and Life.
  assert.match(cfg.pricing.note, /^Pro and Life cost more on iPhone/);
  assert.match(liveFixture().pages["index.html"].after, /Pro and Life cost more on iPhone, where Apple sets the price\./);
});

test("testimonials: only a quote with a name shows, a hidden one is not in the HTML, none hides the section", () => {
  assert.equal(cfg.testimonials.length, 3);
  // masa-app docs/specs/testimonials.md: first name and last initial, no anonymous option.
  for (const q of cfg.testimonials.filter((x) => x.visible)) assert.match(q.caption, /^[A-Z][a-z]+ [A-Z]\./, q.id);
  assert.doesNotMatch(page("index.html"), /Masa member</);
  // One quote is a single centered card; more than one is a grid.
  assert.match(BLOCKS.testimonials.render(cfg, { pad: "" }), /max-width:640px; margin:0 auto;/);
  const t = structuredClone(cfg.testimonials).map((x) => ({ ...x, visible: true }));
  assert.match(BLOCKS.testimonials.render(withCfg({ testimonials: t }), { pad: "" }), /display:grid/);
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

test("support page: Help for members, support@ if they can't sign in, hello@ for everyone else, no crisis block", () => {
  const html = page("support.html");
  assert.ok(html.includes('href="https://app.masa.life/help"'));
  assert.match(html, /Can't sign in\? Email <a href="mailto:support@masa\.life">/);
  assert.match(html, /Not a member yet\?<\/h2>\s*<p>Questions about Masa: email <a href="mailto:hello@masa\.life">/);
  assert.doesNotMatch(html, /crisis/i);
  const full = BLOCKS.support.render(withCfg({ support: { email: "x@masa.life", memberEmail: "m@masa.life", hours: "Mon" } }), { pad: "" });
  assert.ok(full.includes("support hours, Mon,") && full.includes("mailto:m@masa.life") && full.includes("mailto:x@masa.life"));
  const bare = BLOCKS.support.render(withCfg({ support: { email: null, memberEmail: null, hours: null } }), { pad: "" });
  assert.ok(!bare.includes("mailto:"));
});

test("every page's footer links to /support", () => {
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "start.html", "trying.html"]) {
    const footer = page(name).split("<footer")[1];
    assert.ok(footer && footer.includes('href="/support"'), name);
  }
  assert.match(readFileSync(join(ROOT, ".assetsignore"), "utf8"), /^!\/support\.html$/m);
  assert.match(readFileSync(join(ROOT, "sitemap.xml"), "utf8"), /<loc>https:\/\/masa\.life\/support<\/loc>/);
});

test("before launch the hero has one Start free button and the iPhone line, with no badge and no Google Play", () => {
  const off = BLOCKS["hero-cta"].render(withCfg({ IOS_LIVE: false }), { pad: "" });
  assert.match(BLOCKS["ios-coming"].render(withCfg({ IOS_LIVE: false }), { pad: "" }), /<strong>On iPhone January 15\.<\/strong> Start on the web today, and your account comes with you\./);
  assert.match(off, /href="https:\/\/app\.masa\.life\/login\?mode=signup" class="cta btn">Start free</);
  assert.equal((off.match(/class="cta/g) || []).length, 1);
  assert.doesNotMatch(off, /apps\.apple\.com|Google Play|app-store-badge/);
  // Headline, button, trust line, then the iPhone line.
  const index = page("index.html");
  const order = ["<h1", ">Start free</a>\n            <a class=\"more hero-see", "Your data is never sold</span></p>", "On iPhone January 15."].map((s) => index.indexOf(s));
  assert.ok(order.every((at, i) => at > (order[i - 1] ?? 0)), `hero order ${order}`);
  // If the date slips, clearing iosLaunchDate removes the line rather than leaving a past date.
  assert.equal(BLOCKS["ios-coming"].render(withCfg({ IOS_LIVE: false, iosLaunchDate: "" }), { pad: "" }), "");
});

test("the share image's headline and alt text match the hero headline", () => {
  const h1 = page("index.html").match(/<h1>([^<]*)<\/h1>/)[1].replace("&nbsp;", " ");
  const og = readFileSync(join(ROOT, "scripts/make-og-image.py"), "utf8");
  const lines = JSON.parse(og.match(/^HEAD_LINES = (\[.*\])$/m)[1]).join(" ");
  assert.equal(`${lines} ${og.match(/^SUB = "(.*)"$/m)[1]}`, h1);
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "start.html", "trying.html"]) {
    assert.ok(page(name).includes(`og:image:alt" content="Masa — ${h1[0].toLowerCase()}${h1.slice(1)}"`), name);
  }
});

test("the hero sub-line says what Masa does, and loss stays lower on the page", () => {
  const index = page("index.html");
  const sub = index.match(/<p class="hero-sub">([^<]*)<\/p>/)[1];
  assert.equal(sub, "Track cycles, meds, scans and appointments in one calm place. Your history stays with you through every stage.");
  assert.ok(index.indexOf("<h3>Calm when a pregnancy ends.</h3>") > index.indexOf('id="screens"'));
});

// masa-app's voice guide bans the word; the page says "calm".
test("the home page never says quiet", () => {
  assert.doesNotMatch(page("index.html"), /quiet/i);
  assert.doesNotMatch(readFileSync(join(ROOT, "site.config.json"), "utf8"), /quiet/i);
});

test("Why Masa is different says upgrade prompts are held back after a pregnancy ends, not stopped for good", () => {
  // The app holds upgrade prompts while she is resting after a loss, or for 30 days from it, whichever is longer.
  assert.match(page("index.html"), /<h3>Calm when a pregnancy ends\.<\/h3>\s*<p>After a pregnancy ends, Masa stops the baby updates and holds back the upgrade prompts\. There's a calm place to write, if you want it\.<\/p>/);
});

test("Read the promise goes to the app's privacy policy, not the website's notice", () => {
  assert.match(page("index.html"), /<a class="more" href="https:\/\/app\.masa\.life\/privacy-policy">Read the promise /);
});

// The hero's button again, under "What's free, for good" and in the closing block.
const between = (html, a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
test("Start free is under the free list and in the closing block, and follows the launch switch like the hero", () => {
  const start = /<a href="([^"]*)" class="(cta btn[^"]*)">Start free<\/a>/g;
  const badge = /<a class="hero-badge" href="([^"]*)"/g;
  const all = (re, html) => [...html.matchAll(re)].map((m) => m.slice(1).join(" "));
  const off = page("index.html");
  const on = liveFixture().pages["index.html"].after;
  for (const [html, badges] of [[off, 0], [on, 1]]) {
    const hero = between(html, "<!-- render:hero-cta -->", "<!-- /render:hero-cta -->");
    for (const [from, to] of [['id="free"', "<!-- OFFERINGS -->"], ['id="start"', "<!-- CONTACT -->"]]) {
      const part = between(html, from, to);
      assert.equal(all(start, part).length, 1, from);
      assert.deepEqual(all(start, part), all(start, hero), from);
      assert.equal(all(badge, part).length, badges, from);
      assert.deepEqual(all(badge, part), all(badge, hero), from);
    }
    // Directly under the IUI line, with nothing after it.
    assert.match(between(html, 'id="free"', "<!-- OFFERINGS -->"), /IVF and later pregnancy tools are available with a paid plan, if you need them\.<\/p>\s*<!-- render:start-free -->/);
    assert.doesNotMatch(between(html, 'id="free"', "<!-- OFFERINGS -->").split("<!-- /render:start-free -->")[1], /<p|<a/);
  }
});

// Item 9: with the switch off, no page carries anything from Batch 2.
const IOS_MARKS = [/on iPhone, where Apple|cost more on iPhone|Prices on iPhone/, /apps\.apple\.com/, /apple-itunes-app/, /app-store-badge/, /app-store-qr/, /Get the app/, /Already have the iPhone app/, /data-device/];
test("IOS_LIVE is false, and no page carries a badge, banner meta, QR or App Store link", () => {
  assert.equal(cfg.IOS_LIVE, false);
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "start.html", "trying.html"]) {
    for (const mark of IOS_MARKS) assert.doesNotMatch(page(name), mark, `${name} has ${mark}`);
  }
});

// A copy of the site with IOS_LIVE on and stand-in launch files, so the
// launch-day render can be tested before Jerry has the real values.
function liveFixture(patch = {}) {
  const root = mkdtempSync(join(tmpdir(), "masa-live-"));
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "start.html", "trying.html"]) {
    cpSync(join(ROOT, name), join(root, name));
  }
  mkdirSync(join(root, "assets", "press"), { recursive: true });
  for (const { key } of Object.values(AD_PAGES)) {
    if (existsSync(join(ROOT, "assets", key))) cpSync(join(ROOT, "assets", key), join(root, "assets", key), { recursive: true });
  }
  for (const { file } of cfg.home.screens.filter((s) => s.file)) cpSync(join(ROOT, "assets", file), join(root, "assets", file));
  const live = withCfg({ IOS_LIVE: true, ...patch });
  live.appStore = { ...live.appStore, appId: "1234567890", providerToken: "118000", ...(patch.appStore || {}) };
  live.press = { ...live.press, screenshots: ["s1.png", "s2.png", "s3.png"].map((file) => ({ file, alt: `Masa on iPhone: ${file}` })), launchNote: "Masa is on iPhone.", ...(patch.press || {}) };
  writeFileSync(join(root, "assets", "app-store-badge.svg"), "<svg/>");
  writeFileSync(join(root, "assets", "app-store-qr.svg"), `<svg data-url="${appStoreLink(live, "site_qr")}"/>`);
  for (const s of live.press.screenshots) writeFileSync(join(root, "assets", "press", s.file), "png");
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
  assert.match(html, /class="store-link nav-get-app" href="https:\/\/apps\.apple\.com\/app\/id1234567890\?pt=118000&ct=site_nav"[^>]*>Get the app</);
  assert.match(html, /ct=site_charter"[^>]*><img src="\/assets\/app-store-badge\.svg" alt="Download Masa on the App Store"/);
  // Charter is still bought on the web: its purchase CTA never points at the store.
  assert.match(html, /href="https:\/\/app\.masa\.life\/login\?mode=signup"[^>]*>Create your account</);
});

test("IOS_LIVE on refuses to render without the app ID, provider token or badge", () => {
  const root = mkdtempSync(join(tmpdir(), "masa-live-"));
  cpSync(join(ROOT, "index.html"), join(root, "index.html"));
  assert.throws(() => renderAll(withCfg({ IOS_LIVE: true }), root), /appId[\s\S]*app-store-badge\.svg is missing/);
});

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1",
  ipadOld: "Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1",
  ipadMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  android: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  androidTablet: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
};

test("device rules: iPhone gets the badge, desktop the QR, Android and the rest web sign-up", async () => {
  const { masaDevice } = await import("./device.mjs");
  assert.equal(masaDevice(UA.iphone, 5, false), "ios");
  assert.equal(masaDevice(UA.mac, 0, false), "desktop");
  assert.equal(masaDevice(UA.windows, 0, false), "desktop");
  assert.equal(masaDevice(UA.android, 5, false), "other");
  assert.equal(masaDevice(UA.androidTablet, 5, false), "other");
  assert.equal(masaDevice("", 0, false), "other");
  // iPadOS Safari says Macintosh; touch points give it away.
  assert.equal(masaDevice(UA.ipadMac, 5, false), "desktop");
  assert.equal(masaDevice(UA.ipadMac, 5, true), "ios");
  assert.equal(masaDevice(UA.ipadOld, 5, true), "ios");
  assert.equal(masaDevice(UA.ipadOld, 5, false), "desktop");
});

test("with IOS_LIVE on, the hero has the badge, web sign-up and QR, and the page script sets the device", () => {
  const html = liveFixture().pages["index.html"].after;
  const hero = html.slice(html.indexOf("<!-- render:hero-cta -->"), html.indexOf("<!-- /render:hero-cta -->"));
  assert.match(hero, /class="hero-badge" href="[^"]*ct=site_hero"[^>]*><img src="\/assets\/app-store-badge\.svg" alt="Download Masa on the App Store"/);
  assert.match(hero, /class="cta btn hero-signup"[^>]*>Start free</);
  assert.match(hero, /class="store-qr"[\s\S]*src="\/assets\/app-store-qr\.svg"/);
  assert.doesNotMatch(html, /On iPhone January/);
  // No JavaScript: no data-device, so nothing hides the badge or sign-up, and the QR's default is hidden.
  const css = html.slice(html.indexOf("<!-- render:head-ios -->"), html.indexOf("<!-- /render:head-ios -->"));
  assert.match(css, /^\s*\.store-qr \{ display: none; \}/m);
  for (const rule of css.match(/^.*\{[^}]*\}$/gm)) {
    if (/hero-badge|hero-signup|store-link/.test(rule)) assert.match(rule, /html\[data-device=/, rule);
  }
  // Run the page's own script with each user agent.
  const script = css.match(/<script>([\s\S]*?)<\/script>/)[1];
  const run = (ua, tp) => {
    const attrs = {};
    new Function("navigator", "document", script)({ userAgent: ua, maxTouchPoints: tp }, { documentElement: { setAttribute: (k, v) => (attrs[k] = v) } });
    return attrs["data-device"];
  };
  assert.equal(run(UA.iphone, 5), "ios");
  assert.equal(run(UA.mac, 0), "desktop");
  assert.equal(run(UA.ipadMac, 5), cfg.ipadSupported ? "ios" : "desktop");
  assert.equal(run(UA.android, 5), "other");
});

test("IOS_LIVE on refuses a QR code that encodes another link", () => {
  const { root, live } = liveFixture();
  writeFileSync(join(root, "assets", "app-store-qr.svg"), '<svg data-url="https://apps.apple.com/app/id1?pt=1&amp;ct=site_qr"/>');
  assert.throws(() => renderAll(live, root), /does not encode/);
});

test("with IOS_LIVE on, every page but the ad pages has the Smart App Banner meta, and only the homepage and the ad pages have the device script", () => {
  const { pages } = liveFixture();
  for (const [name, p] of Object.entries(pages)) {
    // The ad pages leave the banner off: its installs would not count under their campaign.
    assert.equal(p.after.includes('<meta name="apple-itunes-app" content="app-id=1234567890" />'), !(name in AD_PAGES), name);
    assert.equal(/data-device/.test(p.after), name === "index.html" || name in AD_PAGES, name);
  }
});

test("with IOS_LIVE on, Charter says it carries over to the iPhone app", () => {
  const html = liveFixture().pages["index.html"].after;
  const cta = html.indexOf(">Create your account<");
  const line = html.indexOf("Already have the iPhone app? Your Charter membership applies there the moment you claim it.");
  assert.ok(cta > 0 && line > cta, "the line sits under the CTA");
  assert.match(html, /available on the web at app\.masa\.life for the first 500 members\. It works in the iPhone app too\./);
});

test("with IOS_LIVE on, the press page has the app: link, icons, screenshots and launch note, no founder photo", () => {
  const html = liveFixture().pages["press.html"].after;
  const app = html.slice(html.indexOf("<!-- render:press-ios -->"), html.indexOf("<!-- /render:press-ios -->"));
  assert.match(app, /ct=site_press"/);
  assert.match(app, /masa-app-icon-1024\.png/);
  assert.match(app, /masa-app-icon-512\.png/);
  assert.equal((app.match(/<figure>/g) || []).length, 3);
  assert.match(app, /Masa is on iPhone\./);
  assert.doesNotMatch(app, /founder/i);
});

test("IOS_LIVE on refuses the press page without a launch note or with too few screenshots", () => {
  const { root, live } = liveFixture();
  assert.throws(() => renderAll({ ...live, press: { ...live.press, launchNote: null } }, root), /launchNote/);
  assert.throws(() => renderAll({ ...live, press: { ...live.press, screenshots: live.press.screenshots.slice(0, 2) } }, root), /3 to 5/);
});

test("the switch removes the \"On iPhone\" line from every page (item 15)", () => {
  assert.match(page("index.html"), /On iPhone January 15\./);
  for (const [name, p] of Object.entries(liveFixture().pages)) assert.doesNotMatch(p.after, /On iPhone January|Start on the web today/, name);
});

// Standing rule: no third-party scripts, fonts, images or CDNs.
test("no page or stylesheet loads anything from another host, before or after launch", () => {
  // Anything the browser fetches: scripts, stylesheets, icons, preloads, images, frames, CSS urls.
  const FETCHED = /(<script[^>]+src=|<link[^>]+rel=["']?(?:stylesheet|icon|apple-touch-icon|preload|modulepreload|manifest|prefetch|preconnect|dns-prefetch)[^>]*href=|<img[^>]+src=|<source[^>]+srcset=|<iframe[^>]+src=|url\(|@import\s+)["']?((?:https?:)?\/\/[^"')\s>]*)/gi;
  const check = (name, raw) => {
    const text = raw.replace(/<!--[\s\S]*?-->/g, ""); // comments explain history; they fetch nothing
    for (const m of text.matchAll(FETCHED)) {
      if (!/^(https:)?\/\/masa\.life\//.test(m[2])) assert.fail(`${name} loads from another host: ${m[0]}`);
    }
    assert.doesNotMatch(text, /fonts\.googleapis|fonts\.gstatic|cdnjs|jsdelivr|unpkg|googletagmanager|google-analytics|connect\.facebook|tools\.applemarketingtools/i, name);
  };
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "start.html", "trying.html", "_headers"]) check(name, page(name));
  for (const [name, p] of Object.entries(liveFixture().pages)) check(`${name} (IOS_LIVE)`, p.after);
});

// The home page (brief of 25 Dec 2026).
test("the nav is three links, Sign in and one Start free button", () => {
  const html = page("index.html");
  const nav = html.slice(html.indexOf("<nav class=\"nav-links"), html.indexOf("</nav>"));
  assert.deepEqual([...nav.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)</g)].map((m) => `${m[2]} ${m[1]}`), [
    "What we offer #offerings", "Pricing #pricing", "Founder's story #story",
    "Sign in https://app.masa.life", "Start free https://app.masa.life/login?mode=signup",
  ]);
});

test("every link to a section of the home page has its section", () => {
  for (const html of [page("index.html"), liveFixture().pages["index.html"].after]) {
    for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${m[1]}"`), `#${m[1]}`);
  }
});

test("the screens row reuses files by path, leaves out one with no file, and can be reached by keyboard", () => {
  const html = BLOCKS["home-screens"].render(cfg, { pad: "", root: ROOT });
  const ready = cfg.home.screens.filter((s) => s.file);
  assert.equal((html.match(/<figure>/g) || []).length, ready.length);
  for (const s of ready) assert.ok(html.includes(`src="/assets/${s.file}"`), s.file);
  assert.doesNotMatch(html, /src="\/assets\/"|alt=""/);
  assert.match(html, /class="screen-row" role="region" aria-label="App screens" tabindex="0"/);
  const render = (s) => BLOCKS["home-screens"].render(withCfg({ home: { screens: [s] } }), { pad: "", root: ROOT });
  assert.equal(render({ ...ready[0], file: "" }), "");
  assert.throws(() => render({ ...ready[0], file: "home/nope.webp" }), /missing/);
  assert.throws(() => render({ ...ready[0], alt: "" }), /needs caption, alt/);
});

test("the home page makes no claim the app doesn't keep", () => {
  const html = page("index.html");
  // Each was checked against masa-app on 25 Dec 2026 and is not true as written:
  // paid parts go read-only on Core, some visit reminders continue after a loss,
  // and the first IUI cycle is a 30-day trial.
  assert.doesNotMatch(html, /nothing is lost or locked|visits you no longer need/i);
  const free = html.slice(html.indexOf('<div class="free">'), html.indexOf("<!-- OFFERINGS"));
  assert.doesNotMatch(free.match(/<ul>[\s\S]*?<\/ul>/)[0], /IUI/);
  assert.match(free, /first IUI cycle is free for 30 days/);
});

test("the full letter opens in place without JavaScript", () => {
  assert.match(page("index.html"), /<details class="letter">\s*<summary><span>Read the full letter<\/span><\/summary>[\s\S]*I built Masa at 4 AM[\s\S]*Every season, yours\.<\/p>\s*<\/div>\s*<\/details>/);
});

// The ad pages: masa.life/start and masa.life/trying.
const signupHrefs = (html) => [...html.matchAll(/<a class="[^"]*" href="([^"]*)" data-signup>/g)].map((m) => m[1]);

test("/start has the approved copy, is noindex, and nothing on the site links to it", () => {
  const html = page("start.html");
  for (const s of [
    "<h1>Track it all. Make sense of what’s happening. Write how you feel.</h1>",
    '<p class="sub">One private place for your cycle, fertility care and pregnancy. See your cycles side by side, and keep every result, visit and note together.</p>',
    "What’s free, for good",
    "<li>Cycle tracking: period, temperature and signs</li>",
    "<li>Your full history, with no time limit</li>",
    "<li>Pregnancy through the first trimester</li>",
    "Your first IUI cycle is free for 30 days. IVF and later pregnancy tools are available with a paid plan, if you need them.</p>",
    "Founded by a woman who’s walked this path.",
    "Every season, yours.",
  ]) assert.ok(html.includes(s), s);
  assert.deepEqual([...html.matchAll(/<figcaption>([^<]*)</g)].map((m) => m[1]), ["Marie S. · Resting", "Your cycle logs and estimates, together.", "Your record of each cycle, in one place.", "Every med, every dose, in one place.", "Your words stay yours."]);
  assert.deepEqual([...html.matchAll(/<img src="\/assets\/([^"]*\.webp)"/g)].map((m) => m[1]), ["home/this-cycle.webp", "start/this-cycle.webp", "home/meds.webp", "start/journal.webp"]);
  const text = html.replace(/<style>[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>/g, "");
  assert.ok(text.includes("Free for cycle tracking · No ads, ever · Your data is never sold"));
  assert.ok(text.includes("Temperature charts · Ovulation tests · Medication doses · Scan and lab logs · Cycle comparison"));
  // Bella, 26 Dec 2026: words this page does not use, and nothing that is not on prod.
  assert.doesNotMatch(html.replace(/<style>[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ""), /gentle|\bsmart\b|friend|confidant|no judgment|no scores|plain-language|quiet|ask masa|\bvoice\b|intelligence/i);
  // The founder line sits under the first button, then the quote and what it tracks, before the screens.
  const at = ["<h1>", 'class="sub"', "data-signup", 'class="note"', 'class="founder"', 'class="quote"', 'class="tracks"', 'class="screens"', 'class="plans"'].map((c) => html.indexOf(c));
  assert.ok(at.every((n) => n > 0), `missing: ${at}`);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "sitemap.xml", "llms.txt"]) {
    assert.doesNotMatch(page(name), /href="(https:\/\/masa\.life)?\/(start|trying)"/, name);
    // The privacy notice names the pages in words, for the count they send.
    if (name !== "privacy.html") assert.doesNotMatch(page(name), /masa\.life\/(start|trying)/, name);
  }
  assert.match(page(".assetsignore"), /^!\/start\.html$/m);
});

test("/trying has the approved copy, is noindex, and leaves out what the brief leaves out", () => {
  const html = page("trying.html");
  for (const s of [
    "<title>Trying to conceive, with Masa</title>",
    "<h1>Trying to conceive? A calm, private place for your cycle.</h1>",
    '<p class="sub">Log your period, temperatures and signs, and see your estimated fertile window. Free, with no ads.</p>',
    '<p class="founder">Founded by a woman who’s walked this path.</p>',
    '<p class="plans">IUI, IVF and later pregnancy tools are available with a paid plan, if you need them.</p>',
    '<meta name="robots" content="noindex" />',
  ]) assert.ok(html.includes(s), s);
  const text = html.replace(/<[^>]+>/g, "");
  assert.ok(text.includes("Free for cycle tracking · No ads, ever · Your data is never sold"));
  // Headline, sub-line, button, promises, founder line, in that order.
  const at = ["<h1>", 'class="sub"', "data-signup", 'class="note"', 'class="founder"', 'class="screens"', 'class="plans"'].map((s) => html.indexOf(s));
  assert.ok(at.every((i) => i > 0), `missing: ${at}`);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.deepEqual([...html.matchAll(/<figcaption>([^<]*)</g)].map((m) => m[1]), ["Your cycle logs and estimates, together.", "Your temperatures, charted for you.", "Your words stay yours."]);
  // No IVF, scan or loss screen: the alt text says what each one shows.
  for (const m of html.matchAll(/<figure>[\s\S]*?<\/figure>/g)) assert.doesNotMatch(m[0], /\b(ivf|iui|scan|follicle|embryo|transfer|loss|miscarriage|pregnan)/i);
  assert.doesNotMatch(html.replace(/<!--[\s\S]*?-->/g, ""), /charter|\$\d|\/learn|testimonial|AI-first|waitlist/i);
  assert.match(page(".assetsignore"), /^!\/trying\.html$/m);
});

test("/start quotes the home page's own testimonial entry, launch switch on or off, and hiding it hides it", () => {
  const quote = "<blockquote>“Masa is like my virtual companion that doesn’t judge me.”</blockquote>";
  assert.ok(page("start.html").includes(quote));
  assert.ok(liveFixture().pages["start.html"].after.includes(quote));
  const render = (over, id = "marie-resting") =>
    BLOCKS["start-quote"].render(withCfg({ start: { ...cfg.start, quote: id }, testimonials: cfg.testimonials.map((t) => (t.id === "marie-resting" ? { ...t, ...over } : t)) }), { pad: "", page: "start.html" });
  assert.equal(render({ visible: false }), "");
  assert.equal(render({}, ""), "");
  assert.throws(() => render({}, "nobody"), /not in testimonials/);
  // Shortened, never reworded.
  assert.throws(() => render({ short: "Masa never judges me." }), /word for word/);
  assert.throws(() => render({ short: undefined }), /word for word/);
});

test("both ad pages carry the same shared look, header, footer and script", () => {
  for (const name of Object.keys(AD_PAGES)) {
    for (const block of ["head-ios", "ad-style", "ad-brand", "ad-footer", "ad-script"]) {
      assert.equal(page(name).split(`<!-- render:${block} -->`).length, 2, `${name} ${block}`);
    }
    assert.equal(page(name).split("<!-- render:start-cta -->").length, 3, name);
  }
});

for (const [name, { key }] of Object.entries(AD_PAGES)) {
  test(`/${key}'s only ways out are sign-up and the three footer links`, () => {
    const hrefs = [...page(name).matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);
    const signup = "https://app.masa.life/login?mode=signup";
    assert.deepEqual(hrefs, [signup, signup, "/privacy", "https://app.masa.life/terms", "/support"]);
  });
}

const LANDING = "https://app.masa.life/api/public/campaign-landing";
// Runs an ad page's script as a page load. The script sees only what is passed
// in, so reading anything else (cookies, referrer, navigator) throws or is caught here.
function runAdPage(html, search, { tab = {}, storage, send = () => Promise.resolve() } = {}) {
  const script = html.match(/<script>([\s\S]*?)<\/script>\s*<!-- \/render:ad-script -->\s*<\/body>/)[1];
  const links = signupHrefs(html).map((href) => ({ href, getAttribute: () => href, setAttribute(_k, v) { this.href = v; } }));
  assert.equal(links.length, 2);
  const sent = [];
  const sessionStorage = storage ?? { getItem: (k) => tab[k] ?? null, setItem: (k, v) => void (tab[k] = v) };
  const fetch = (url, init) => (sent.push({ url, init }), send());
  const none = undefined;
  new Function("window", "location", "document", "sessionStorage", "fetch", "localStorage", "navigator", "screen", "XMLHttpRequest", "Image", script)(
    { URLSearchParams }, { search }, { querySelectorAll: () => links }, sessionStorage, fetch, none, none, none, none, none,
  );
  assert.equal(links[0].href, links[1].href);
  return { href: links[0].href, sent, tab };
}

for (const [name, { key }] of Object.entries(AD_PAGES)) {
  test(`/${key} tells the app it was opened, once per tab, with the two values and no cookies`, () => {
    const html = page(name);
    const ad = "?utm_source=instagram&utm_medium=paid&utm_campaign=reel-retest&fbclid=abc&email=a%40b.c";
    const first = runAdPage(html, ad);
    // Compared whole: one more field, header or option fails.
    assert.deepEqual(first.sent, [{
      url: LANDING,
      init: {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
        body: '{"source":"instagram","campaign":"reel-retest"}',
      },
    }]);
    assert.deepEqual(first.tab, { "masa.start_counted": "1" });
    const reload = runAdPage(html, ad, { tab: first.tab });
    assert.deepEqual(reload.sent, []);
    assert.equal(reload.href, first.href);
    assert.equal(runAdPage(html, ad).sent.length, 1, "a new tab counts again");
  });

  test(`/${key} sends and stores nothing without both parameters`, () => {
    for (const search of ["", "?utm_source=instagram", "?utm_campaign=reel-retest", "?utm_source=&utm_campaign=reel-retest", "?fbclid=abc"]) {
      const { sent, tab } = runAdPage(page(name), search);
      assert.deepEqual([sent, tab], [[], {}], search);
    }
  });

  test(`/${key}'s buttons keep their tags when the request or tab storage is blocked`, async () => {
    const html = page(name);
    const ad = "?utm_source=instagram&utm_campaign=reel-retest";
    const want = "https://app.masa.life/login?mode=signup&utm_source=instagram&utm_campaign=reel-retest";
    assert.equal(runAdPage(html, ad, { send: () => Promise.reject(new TypeError("blocked")) }).href, want);
    assert.equal(runAdPage(html, ad, { send: () => { throw new TypeError("blocked"); } }).href, want);
    const deny = () => { throw new Error("denied"); };
    for (const storage of [{ getItem: deny, setItem: deny }, { getItem: () => null, setItem: deny }]) {
      const r = runAdPage(html, ad, { storage });
      assert.equal(r.href, want);
      assert.deepEqual(r.sent, [], "no way to keep it to one per tab, so nothing is sent");
    }
    await new Promise((done) => setTimeout(done, 0)); // an unhandled rejection fails the run
  });
}

test("only the ad pages send anything, and the privacy notice says what", () => {
  for (const name of ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html"]) {
    assert.doesNotMatch(page(name), /campaign-landing|\bfetch\(|sendBeacon|XMLHttpRequest/, name);
  }
  const privacy = page("privacy.html");
  assert.ok(privacy.includes("runs no third-party analytics, advertising, tracking pixels or social-media trackers"));
  assert.ok(privacy.includes("<h2>Counting visits from our posts</h2>\n      <p>Some links we post ourselves, for example on Instagram, open masa.life/start or masa.life/trying with a short tag naming the post. When the page opens, it sends that tag to the Masa app once, and we add one to a daily total for that post. We do not save your IP address, your device or anything else about you with the total, and we do not tell the platform where you saw the post. Your browser remembers that the visit was counted only until you close the tab.</p>"));
});

for (const [name, { key, campaign }] of Object.entries(AD_PAGES)) {
  test(`/${key} passes utm_source and utm_campaign to sign-up, and nothing else`, () => {
    const html = page(name);
    const run = (search) => runAdPage(html, search).href;
    const plain = "https://app.masa.life/login?mode=signup";
    assert.equal(run("?utm_source=instagram&utm_medium=paid&utm_campaign=reel-retest&fbclid=abc&email=a%40b.c"), `${plain}&utm_source=instagram&utm_campaign=reel-retest`);
    assert.equal(run(""), plain);
    assert.equal(run("?utm_source=instagram"), plain);
    assert.equal(run("?utm_campaign=reel-retest"), plain);
    // A crafted value stays one value: it cannot add a parameter or change the host.
    const odd = new URL(run("?utm_source=x%26email%3Da&utm_campaign=%22%3E%23y"));
    assert.equal(odd.origin, "https://app.masa.life");
    assert.deepEqual([...odd.searchParams.keys()], ["mode", "utm_source", "utm_campaign"]);
    assert.equal(odd.hash, "");
  });

  test(`with IOS_LIVE on, /${key} leads with the badge on iPhone and web sign-up everywhere else`, () => {
    const html = liveFixture().pages[name].after;
    assert.equal(html.match(new RegExp(`class="start-badge" href="[^"]*ct=${campaign}"[^>]*><img src="/assets/app-store-badge\\.svg"`, "g")).length, 2);
    assert.equal(html.match(/>Start free</g).length, 2);
    assert.equal(html.match(/>Or create your free account on the web</g).length, 2);
    assert.equal(signupHrefs(html).length, 4, "both web links carry the campaign");
    // No JavaScript: the badge and "Start free" have no rule that hides them.
    const css = html.slice(html.indexOf("<!-- render:head-ios -->"), html.indexOf("<!-- /render:head-ios -->"));
    for (const rule of css.match(/^.*\{[^}]*display: none[^}]*\}$/gm)) {
      if (/start-badge|start-signup/.test(rule)) assert.match(rule, /html\[data-device=/, rule);
    }
    assert.match(css, /html\[data-device="ios"\] \.start-signup \{ display: none; \}/);
    assert.match(css, /html\[data-device="desktop"\] \.start-badge, html\[data-device="other"\] \.start-badge \{ display: none !important; \}/);
  });
}

test("an ad page shows a screen only when its image is there, with alt text and a size", () => {
  const root = mkdtempSync(join(tmpdir(), "masa-start-"));
  mkdirSync(join(root, "assets", "start"), { recursive: true });
  writeFileSync(join(root, "assets", "start", "meds.png"), "png");
  const render = (screens) => BLOCKS["start-screens"].render(withCfg({ start: { screens } }), { pad: "", page: "start.html", root });
  const meds = { file: "meds.png", caption: "Every med", alt: "Medications", width: 780, height: 1695 };
  assert.equal(render([{ ...meds, file: "" }]), "");
  assert.match(render([meds, { ...meds, file: "", caption: "Later" }]), /<img src="\/assets\/start\/meds\.png" alt="Medications" width="780" height="1695"[\s\S]*<figcaption>Every med</);
  assert.doesNotMatch(render([meds, { ...meds, file: "", caption: "Later" }]), /Later/);
  assert.throws(() => render([{ ...meds, file: "gone.png" }]), /is missing/);
  assert.match(render([{ ...meds, file: "start/meds.png" }]), /src="\/assets\/start\/meds\.png"/);
  assert.throws(() => render([{ ...meds, file: "home/meds.png" }]), /assets\/home\/meds\.png .*is missing/);
  for (const key of ["caption", "alt", "width", "height"]) assert.throws(() => render([{ ...meds, [key]: undefined }]), /needs caption, alt/, key);
});

test("no underlined text links in the blocks this change adds", () => {
  const { pages } = liveFixture();
  for (const [name, p] of Object.entries(pages)) {
    for (const m of p.after.matchAll(/<!-- render:([a-z-]+) -->([\s\S]*?)<!-- \/render:\1 -->/g)) {
      assert.doesNotMatch(m[2], /text-decoration:\s*underline|class="(file-link|story-link)"/, `${name} ${m[1]}`);
    }
  }
  assert.match(page("support.html"), /a \{ color: #4A4E5A; text-decoration: none;/);
});

const unesc = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const faqIn = (html) => {
  const at = html.indexOf('<div id="faq"');
  const part = html.slice(at, html.indexOf("<!-- /render:faq -->", at));
  return {
    visible: [...part.matchAll(/<details>\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map((m) => [unesc(m[1]), unesc(m[2])]),
    data: JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(part)[1]),
  };
};

test("the questions and their structured data say the same thing, word for word, before and after launch", () => {
  const before = page("index.html");
  for (const html of [before, liveFixture().pages["index.html"].after]) {
    const { visible, data } = faqIn(html);
    assert.equal(visible.length, 6);
    assert.equal(data["@type"], "FAQPage");
    assert.deepEqual(data.mainEntity.map((x) => [x.name, x.acceptedAnswer.text]), visible);
    for (const x of data.mainEntity) assert.deepEqual([x["@type"], x.acceptedAnswer["@type"]], ["Question", "Answer"]);
    assert.doesNotMatch(JSON.stringify(visible), /[{}]/);
  }
  assert.ok(before.indexOf('id="charter"') < before.indexOf('id="faq"') && before.indexOf('id="faq"') < before.indexOf('id="voices"'));
  assert.match(faqIn(before).visible[5][1], new RegExp(`arrives ${cfg.iosLaunchDate}`));
  assert.doesNotMatch(faqIn(liveFixture().pages["index.html"].after).visible[5][1], /arrives/);
});

test("an answer cannot close the structured data's script element", () => {
  const out = BLOCKS.faq.render(withCfg({ faq: [{ q: "Q", a: "</script><b>" }] }), { pad: "" });
  assert.equal(out.match(/<\/script>/g).length, 1);
  assert.ok(!out.includes("<b>"));
});

test("the yearly saving is worked out from the two prices in the row", () => {
  const plan = (id) => cfg.pricing.plans.find((p) => p.id === id);
  assert.deepEqual(["pro", "life", "guide"].map((id) => yearlySaving(plan(id))), ["$15.88", "$24.88", "$12.88"]);
  assert.equal(yearlySaving({ id: "x", price: "$10", alt: "or $100/yr" }), "$20.00");
  assert.throws(() => yearlySaving({ id: "x", price: "$10", alt: "or $120/yr" }), /costs no less/);
  assert.throws(() => yearlySaving({ id: "x", price: "Free", alt: "or $1/yr" }), /no price/);
  assert.doesNotMatch(readFileSync(join(ROOT, "site.config.json"), "utf8"), /15\.88|24\.88|12\.88|saves/);
  // The terms name Pro's price and trial, so they follow the same row.
  const c = structuredClone(cfg);
  c.pricing.plans.find((p) => p.id === "pro").price = "$13.99";
  assert.match(BLOCKS.pricing.render(c, { pad: "" }), /becomes Pro at \$13\.99 a month[\s\S]*Pro<span>\$13\.99\/mo/);
  assert.match(plan("pro").detail, /^14-day/);
  assert.match(cfg.pricing.terms, /14-day Pro trial/);
});

test("Compare plans is closed by default, comes from the config, and leaves Charter to its own panel", () => {
  const html = page("index.html");
  const table = /<details class="letter compare">[\s\S]*?<\/details>/.exec(html)[0];
  const { columns, rows } = cfg.pricing.compare;
  assert.deepEqual(columns, ["core", "pro", "life", "guide"]);
  assert.equal(table.match(/<th scope="row">/g).length, rows.length);
  assert.equal(table.match(/<th scope="col">/g).length, columns.length);
  assert.equal(table.match(/<td>/g).length, rows.length * columns.length + 1);
  assert.doesNotMatch(table, /Charter|Baby|Ask Masa|Perimenopause|Circle/);
  assert.match(table, /class="compare-scroll" role="region" aria-label="Compare plans" tabindex="0"/);
  // The hidden "Not included" text is positioned, so without this the page scrolls sideways on a phone.
  assert.match(html, /\.compare-scroll \{ position: relative;[^}]*overflow-x: auto;/);
  const bad = structuredClone(cfg);
  delete bad.pricing.compare.rows[0].life;
  assert.throws(() => BLOCKS.pricing.render(bad, { pad: "" }), /nothing for life/);
});

test("the visit steps in Private notes say they come with Guide, and link to their public pages", () => {
  const card = /<h3>Private notes<\/h3>[\s\S]*?<\/li>/.exec(page("index.html"))[0];
  assert.match(card, /With Masa Guide/);
  assert.deepEqual([...card.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), ["visit-questions", "visit-summary", "after-the-visit"].map((t) => `https://app.masa.life/tools/${t}`));
});

test("each page's title is the same in the tab, share cards and structured data, and short enough to show whole", () => {
  for (const [name, title] of [["index.html", "Masa: cycle, fertility and pregnancy tracker"], ["reading.html", "Fertility and pregnancy articles and tools | Masa"]]) {
    const html = page(name);
    assert.ok(title.length <= 55);
    assert.ok(html.includes(`<title>${title}</title>`), name);
    assert.ok(html.includes(`property="og:title" content="${title}"`), name);
    assert.ok(html.includes(`name="twitter:title" content="${title}"`), name);
    assert.ok(html.includes(`"name": "${title}"`), name);
  }
});
