// node --test scripts/site/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import worker, { TRYING_TAGS, startTarget } from "../../worker/index.mjs";
import { ROOT } from "./render.mjs";

const read = (name) => readFileSync(join(ROOT, name), "utf8");
const AD_LINK = "/trying?utm_source=instagram&utm_medium=paid&utm_campaign=trying-1";
const env = { ASSETS: { fetch: () => new Response("file") } };

test("/start with no tags goes to the /trying ad link", () => {
  assert.equal(startTarget(""), AD_LINK);
  assert.equal(startTarget("?"), AD_LINK);
  assert.ok(read("README.md").includes(`https://masa.life${AD_LINK}`), "the README's ad link and the redirect's differ");
});

test("a link with its own tags keeps them, unchanged and never completed", () => {
  for (const q of ["?utm_source=instagram&utm_medium=paid&utm_campaign=reel-retest", "?utm_source=other", "?utm_campaign=flyer-1&x=a%20b"]) {
    assert.equal(startTarget(q), `/trying${q}`);
  }
});

test("what Instagram adds to an untagged link is kept beside the tags", () => {
  assert.equal(startTarget("?fbclid=abc"), `/trying?fbclid=abc&${new URLSearchParams(TRYING_TAGS)}`);
});

test("the redirect stays on this site and is never remembered", async () => {
  for (const q of ["", "?utm_source=//evil.example", "?//evil.example", "?a=%0d%0aSet-Cookie:x"]) {
    const res = await worker.fetch(new Request(`https://masa.life/start${q}`), env);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const to = new URL(res.headers.get("location"), "https://masa.life/start");
    assert.equal(to.origin + to.pathname, "https://masa.life/trying");
  }
});

test("the redirect sends the same security headers as the files", async () => {
  const res = await worker.fetch(new Request("https://masa.life/start"), env);
  const site = read("_headers").split("\n/*\n")[1].split("\n\n")[0];
  for (const line of site.split("\n")) {
    const [name, ...value] = line.trim().split(": ");
    if (name !== "Cache-Control") assert.equal(res.headers.get(name), value.join(": "), name);
  }
});

test("only /start is redirected; every other address goes to the files", async () => {
  for (const p of ["/", "/trying", "/startx", "/no-such-page"]) {
    assert.equal(await (await worker.fetch(new Request(`https://masa.life${p}`), env)).text(), "file", p);
  }
});

test("wrangler runs the script for /start only, can reach the files, and keeps no visitor logs", () => {
  const cfg = JSON.parse(read("wrangler.jsonc").replace(/^\s*\/\/.*$/gm, ""));
  assert.equal(cfg.main, "worker/index.mjs");
  assert.deepEqual(cfg.assets, { directory: ".", binding: "ASSETS", run_worker_first: ["/start"] });
  assert.equal(cfg.observability.logs.invocation_logs, false);
});

test("the privacy page says where /start goes and how an untagged visit is counted", () => {
  assert.match(read("privacy.html"), /masa\.life\/start takes you to masa\.life\/trying, and if you open it without a tag, we count the visit/);
});
