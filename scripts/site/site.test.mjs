// node --test scripts/site/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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
