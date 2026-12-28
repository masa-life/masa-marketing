/**
 * masa.life/start sends visitors to masa.life/trying (Bella, 28 Dec 2026).
 *
 * Everything else on the site is a static file. `run_worker_first` in
 * wrangler.jsonc runs this ahead of the files for /start only; the fallback
 * covers addresses with no file, which still get the plain 404. A `_redirects`
 * line could not do this: it cannot tell a tagged link from an untagged one.
 *
 * To bring /start back, see "The /start redirect" in README.md.
 */

// The /trying ad link's own tags. An untagged visit to /start is given these.
export const TRYING_TAGS = { utm_source: "instagram", utm_medium: "paid", utm_campaign: "trying-1" };

/** Where a /start visit goes: /trying, with the link's own query kept as it was. */
export function startTarget(search) {
  const query = search.replace(/^\?/, "");
  const params = new URLSearchParams(query);
  // A link that names itself in any way keeps its own tags, even half of them:
  // completing them would count that visit under a post it did not come from.
  if ([...params.keys()].some((k) => k.startsWith("utm_"))) return `/trying?${query}`;
  const tags = new URLSearchParams(TRYING_TAGS).toString();
  return `/trying?${query ? `${query}&` : ""}${tags}`;
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/start") return env.ASSETS.fetch(request);
    // 302 and no-store, so no browser keeps the redirect once /start is back.
    // `_headers` covers files only, so the security headers are set here.
    return new Response(null, {
      status: 302,
      headers: {
        Location: startTarget(url.search),
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Permissions-Policy": "interest-cohort=()",
        "Strict-Transport-Security": "max-age=2592000; includeSubDomains",
      },
    });
  },
};
