#!/usr/bin/env node
// Writes the generated parts of the site's pages from site.config.json.
//
// A generated part sits between two comments:
//     <!-- render:NAME -->  …  <!-- /render:NAME -->
// and NAME is a block in scripts/site/blocks/. Everything between the markers is
// replaced on every run; edit the block or the config, never the output.
//
// The output is committed, like assets/og-image.png: the site has no build
// step, and what is in the HTML is what ships and what a search engine reads.
// So a block that is off (IOS_LIVE false) writes nothing at all, rather than
// markup hidden with CSS (README, "Launch phases (retired)").
//
//   node scripts/site/render.mjs           rewrite the pages
//   node scripts/site/render.mjs --check   exit 1 if any page is out of date
//   node scripts/site/render.mjs --link CT print the App Store link for a campaign
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BLOCKS } from "./blocks/index.mjs";
import { appStoreLink } from "./appstore.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const PAGES = ["index.html", "accessibility.html", "privacy.html", "reading.html", "press.html", "support.html", "treatment.html", "trying.html"];

export function loadConfig(path = join(ROOT, "site.config.json")) {
  return JSON.parse(readFileSync(path, "utf8"));
}

const MARKER = /^([ \t]*)<!-- render:([a-z0-9-]+) -->[\s\S]*?<!-- \/render:\2 -->/gm;

export function renderPage(text, cfg, page, root = ROOT) {
  return text.replace(MARKER, (_m, pad, name) => {
    const block = BLOCKS[name];
    if (!block) throw new Error(`${page}: unknown block "${name}"`);
    const out = block.render(cfg, { page, pad, root });
    return `${pad}<!-- render:${name} -->\n${out ? out + "\n" : ""}${pad}<!-- /render:${name} -->`;
  });
}

// Everything that must be true before the switch can be on. Each block lists
// its own needs; render refuses rather than ship a half-ready launch.
export function launchProblems(cfg, root = ROOT) {
  if (!cfg.IOS_LIVE) return [];
  return Object.values(BLOCKS).flatMap((b) => (b.launchProblems ? b.launchProblems(cfg, root) : []));
}

export function renderAll(cfg, root = ROOT) {
  const problems = launchProblems(cfg, root);
  if (problems.length) throw new Error("IOS_LIVE is on, but:\n- " + problems.join("\n- "));
  const out = {};
  for (const page of PAGES) {
    let text;
    try {
      text = readFileSync(join(root, page), "utf8");
    } catch {
      continue;
    }
    out[page] = { before: text, after: renderPage(text, cfg, page, root) };
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cfg = loadConfig();
  const args = process.argv.slice(2);
  if (args[0] === "--link") {
    console.log(appStoreLink(cfg, args[1]));
  } else {
    const pages = renderAll(cfg);
    const stale = Object.entries(pages).filter(([, p]) => p.before !== p.after);
    if (args[0] === "--check") {
      for (const [page] of stale) console.error(`${page} is out of date: run node scripts/site/render.mjs`);
      process.exit(stale.length ? 1 : 0);
    }
    for (const [page, p] of stale) writeFileSync(join(ROOT, page), p.after);
    console.log(stale.length ? `Rewrote ${stale.map(([p]) => p).join(", ")}` : "Up to date");
  }
}
