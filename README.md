# masa.life — the company landing page

Single static page on the `masa.life` apex: the brand surface. `app.masa.life`
is the product and `masa.tools` the team workspace; neither is served from this
repo.

This page began life on the `.co` apex as a temporary holding page for Apple
Developer Program enrollment. The `masa.life` cutover in ADR-0184 has since
happened, so **`masa.life` is the live domain and the canonical host**.
`masalife.co` and `masalife.app` are legacy defensive holds and should redirect
here, not serve a copy of this page — two hosts serving the same HTML is how a
site competes with itself for its own name. `docs/reference/environments-and-domains.md`
in masa-app is the current answer on the domain topology; the ADRs are history.

Every absolute URL on the page — canonical, `og:url`, `og:image`, the JSON-LD
`@id`s, `sitemap.xml`, `robots.txt` — points at `https://masa.life`. The
homepage canonical and `og:url` use the trailing slash, `https://masa.life/`,
because that is the URL `www.masa.life` already redirects to and the URL in
the sitemap. If the host ever changes, they all change together.

## Files

- `index.html` — company landing page (inline CSS and a small vanilla-JS nav highlighter). The app screens
  are listed in `home.screens`; each `file` is a path under `assets/`, so an ad page's image can be reused
  rather than copied, and one with an empty `file` is left out. Each image is a whole phone, 780 x 1693.
  `stage` is the life stage shown above the caption; leave it out for no label.
- `accessibility.html` — the accessibility statement, served at `masa.life/accessibility`. This is the
  only copy: the app has no page of its own and links here.
- `privacy.html` — the website privacy notice, served at `masa.life/privacy`. It covers this site
  only; the app's Privacy Policy and Terms live at app.masa.life and are linked as the app's. It
  says the site has no forms, third-party analytics, trackers or cookies of its own, and describes
  the one count /start and /trying send, so adding or changing any of those means changing this page in the
  same commit.
- `reading.html` — public articles and tool outlines, served at `masa.life/reading`. The
  homepage shows four of them, under "Read before you sign up", and links here for the rest.
  `node scripts/check-reading-links.mjs` fails if the /reading list or either page's ItemList
  JSON-LD drift apart, or if a homepage pick is not on the list. Add a URL only after it
  returns 200 with no `noindex`.
- `support.html` — the support page, served at `masa.life/support`: the App Store Connect Support
  URL. Members are sent to Help in the app; its two addresses come from `site.config.json`.
- `start.html` — the ad page for `masa.life/start`. **Nobody sees it at the moment: /start redirects to
  /trying** (see The /start redirect); what follows is how it works when it is served. One
  button: web sign-up, or the App Store badge on iPhone once `IOS_LIVE` is on. It is `noindex`, not in the sitemap, and no page links to it; keep it that
  way. Its script copies `utm_source` and `utm_campaign`, and nothing else, onto the sign-up link,
  then posts the same two to the app once per tab (`https://app.masa.life/api/public/campaign-landing`),
  with no cookies. The tab keeps only a "1" in sessionStorage. The app counts daily totals per link
  (masa-app `src/lib/campaignLink.ts`): `landing` is this page opened, `start` is sign-up reached.
  Only this page and /trying send anything. Name campaigns with lowercase letters, numbers and hyphens
  only, 32 characters at most, and never a health topic. The source must be `instagram`, `tiktok`,
  `facebook`, `x`, `email` or `other`, so a flyer uses `other`; the app drops anything else. An ad
  link looks like
  `https://masa.life/start?utm_source=instagram&utm_medium=paid&utm_campaign=reel-retest`. Its app
  screens are listed, with alt text and size, in `start.screens`: a plain file name is in
  `assets/start/`, one with a folder (`home/meds.webp`) reuses another page's image, and one with no
  file is left out. The member quote is the opening (`short`) of the `testimonials` entry named in
  `start.quote`; hiding that entry takes it off this page and the homepage.
- `trying.html` — the ad page for women trying to conceive, served at `masa.life/trying`. It is /start
  for one audience: same button, campaign tags, count, `IOS_LIVE` switch and rules (`noindex`, linked
  from nowhere). Both pages take their styles, header, footer and script from
  `scripts/site/blocks/adPage.mjs`, and each page's own copy is in its HTML file. Its screens go in
  `assets/trying/` and are listed in `trying.screens`; no IVF, scan or loss screen belongs there. An ad
  link looks like
  `https://masa.life/trying?utm_source=instagram&utm_medium=paid&utm_campaign=trying-1`.
- `worker/index.mjs` — the /start redirect, the only code that runs on this host; everything else is a
  static file.
- `press.html` — the press kit, served at `masa.life/press`. The short description, logo files,
  product screenshots, founder bio, and `press@masa.life`. Screenshots and the fact file live in
  `assets/press/`. `python3 scripts/make-press-kit.py` rebuilds `assets/press/masa-press-kit.zip`
  from those files and the logo icons. The logo PNGs are copied in unchanged.
- `assets/` — logo icon, two fictional Maya Today screenshots (`today-maya-32w.png`, `today-maya-tight.png`), no longer shown on the homepage (the hero's "Your story so far" card is drawn in markup), the app screens in `start/` and `trying/`, which the homepage shows too, `home/` for screens only the homepage uses (none yet), and the Open Graph share card referenced by `index.html`.
- `scripts/make-og-image.py` — regenerates `assets/og-image.png`. Run it when the hero copy changes.
- `robots.txt` — crawl policy; points at the sitemap.
- `sitemap.xml` — every page but `/start` and `/trying`, each with a hand-set `lastmod`.
- `llms.txt` — what Masa is, for the models that now answer questions about it.
- `_headers` — security and cache headers, applied by Workers static assets.
- `.assetsignore` — what the deploy uploads. `wrangler.jsonc` points it at the whole checkout, so this
  file allowlists the site: a new top-level page or directory has to be added here to ship (anything
  under `assets/` already does). `node scripts/check-assets.mjs` asks wrangler what a deploy would
  upload and fails unless it is exactly the site; run it before deploying. It runs the newest
  wrangler 4.x, which may not be the one Workers Builds uses. Do not roll the Worker
  back to a version deployed before this file existed (30 Sep 2026): those versions serve `.git/`,
  `wrangler.jsonc`, `README.md` and `scripts/`.

## What's on the page

- Company name: **Masa Life, Inc.**
- Nav, hero, app screens, why Masa is different, what's free (with a second "Start free"), what we
  offer, reading picks, about,
  founder's story (the full letter opens in place), questions, testimonials, a closing button,
  and contact.
- No forms. No prices and no Charter: plans and prices are in the app, at `app.masa.life/pricing`
  (Bella, 26 Dec 2026). "Start free" links to `app.masa.life/login?mode=signup`
  and "Sign in" to `app.masa.life`. The Charter waitlist form and the launch-phase
  copy were removed on 3 Nov 2026; see **Launch phases (retired)** below.
- Contact email: `hello@masa.life`. Press is `press@masa.life`, on `/press` only.
- Footer links: Website privacy (this site's notice), App privacy policy and App terms (the app's,
  on app.masa.life), Accessibility, Press, Support, Contact, then a hairline and the Instagram mark. The hairline
  is there because the links before it are obligations and the mark is an invitation; in one
  plain row the invitation read as the least important of them.
- **Social profiles** are listed twice and both copies have to agree: as a
  footer link carrying `rel="me"`, and in `sameAs` on the Organization node in
  the JSON-LD. The footer link is for a visitor deciding whether this is a real
  company; `sameAs` is how a search engine ties the profiles to Masa Life, Inc.,
  which is what branded search leans on. Adding a platform means adding both.

  Each one is the platform's own glyph in the platform's own colours, inline in
  the markup rather than fetched, so it cannot arrive late and shift the
  footer. An icon has no text to read, so the anchor carries `aria-label` and
  the `<svg>` carries `aria-hidden="true"` — without the first there is nothing
  to announce, and without the second it gets announced twice. The padding on
  `.social-link` is the tap target, not spacing: a 20px glyph is a 20px thing
  to hit.

  Two things to know before adding a second one. A gradient `id` is global to
  the page and the first definition wins, so each glyph needs its own — hence
  `ig-gradient` rather than `gradient`. And `.social-link:hover` fades rather
  than recolours, because a brand mark in its own colours has no single colour
  to change and repainting somebody else's logo on hover is not the fix.

  Only live profiles go in. A `sameAs` pointing at a 404, or a footer link to an
  empty profile, is worse than leaving the platform out — it is a broken link on
  the one page that has to look real. Instagram is `@app.masa.life`, because
  `masa.life` and `masalife` were both taken; TikTok, YouTube, Facebook and
  Pinterest are not listed because they were not confirmed live.
- No analytics beyond the one count /start and /trying send (above). Nothing here measures whether any of the search work below
  lands; Search Console is the only feedback loop the page currently has.
- `index`able (the previous `noindex` has been removed so Apple can verify the site).

## The /start redirect

Since 28 Dec 2026 `masa.life/start` sends people to `masa.life/trying` (Bella). `worker/index.mjs`
does it, and `run_worker_first` in `wrangler.jsonc` runs it for that one address.

- **Untagged visits** get the /trying ad link's tags (`trying-1`), so a bare `masa.life/start` counts
  as that ad, wherever the person found it.
- **Tagged links** keep their own tags. From that date `reel-retest` counts people who saw /trying;
  its earlier numbers are /start's.
- **The page-load count** is sent by /trying when it opens, once, as for its own links.
- **On launch day** iPhones get /trying's badge (`trying_page`); `start_page` gets nothing while the
  redirect is on.
- It is a 302 with `no-store`, so browsers do not remember it.
- **No visitor logs.** `invocation_logs` is `false` in `wrangler.jsonc`; with a script on this host it is
  otherwise on, and would keep each visit's address and headers.

To bring /start back, revert that pull request (masa-marketing#54). By hand: delete the whole
`run_worker_first` line (wrangler refuses an empty list), `main`, `binding`, `worker/` and
`scripts/site/redirect.test.mjs`, then take out this section, the notes about the redirect under Files and
Deploy, and the sentence about it on /privacy. `start.html` is still rendered and tested, so it is ready.

## Site config, render script and the iPhone launch

`site.config.json` holds what changes without a redesign: the
questions, the testimonial flags, the support details, and the iPhone launch switch.
`node scripts/site/render.mjs` writes the parts of each page that sit
between `<!-- render:NAME -->` and `<!-- /render:NAME -->` from it (the
blocks are in `scripts/site/blocks/`). Edit the config or the block, never
the text between the markers, then run the script and commit the pages.
The output is committed because there is no build step; a block that is off
writes nothing, so no hidden copy reaches the HTML (see Launch phases).

    node scripts/site/render.mjs            # rewrite the pages
    node scripts/site/render.mjs --check    # fail if a page is out of date
    node --test scripts/site/*.test.mjs     # the site's tests

**Values that wait on a person** are empty and are left out of the page until
filled: `appStore.appId` and `appStore.providerToken` (Jerry, from App Store
Connect). `support.hours` is null by choice, and /support has no crisis block
(Bella, 15 Dec 2026).

**Copies kept by hand.** The `faq` answers copy masa-app: the free list, what
Pro and Life add, the 14-day trial and how cancelling works, from
`docs/specs/pricing.md` and the Terms. The trial length is really set in
Paddle. When one changes, change the answer here in the same week.

**If the launch date slips,** change `iosLaunchDate`, or set it to `""` to
take the "On iPhone" line off the page, and re-render.

### App Store links

Every App Store link is built by `appStoreLink()` in
`scripts/site/appstore.mjs`:

    https://apps.apple.com/app/id<APP_ID>?pt=<PROVIDER_TOKEN>&ct=<campaign>

and refuses a campaign that is not on the list in `site.config.json`, so App
Store Connect's campaign report stays readable. The campaigns:

| Campaign | Where |
|---|---|
| `site_hero` | Hero badge (masa.life) |
| `site_nav` | "Get the app" in the nav |
| `site_qr` | The QR code beside desktop sign-up |
| `site_press` | masa.life/press |
| `start_page` | Badges on masa.life/start |
| `trying_page` | Badges on masa.life/trying |
| `flyer_clinic` | Printed clinic flyers |
| `ig_bio` | The Instagram bio link |

Flyers and Instagram are not on this site, but use these exact tokens so
the report adds up. Print one with
`node scripts/site/render.mjs --link flyer_clinic`.

### Launch day (IOS_LIVE)

`IOS_LIVE` is flipped by hand once Apple has released the app, never by
date, because App Review can slip. Deploy authority: Bella or Jerry.

1. Jerry puts `appStore.appId` and `appStore.providerToken` in
   `site.config.json`, and Apple's official black "Download on the App
   Store" badge (SVG, from Apple's Marketing Resources) at
   `assets/app-store-badge.svg`. Never hotlink it.
2. `pip install segno` then
   `python3 -I scripts/site/make-qr.py "$(node scripts/site/render.mjs --link site_qr)"`
   writes `assets/app-store-qr.svg`.
3. Add 3 to 5 iPhone screenshots from the App Store set to `assets/press/`
   and list them, with alt text, in `press.screenshots`; Bella writes
   `press.launchNote`.
4. Set `IOS_LIVE` to `true` (and `ipadSupported` if the build runs on
   iPad), run `node scripts/site/render.mjs` and the tests, and push to
   `master`. Render refuses the switch while anything above is missing.
5. In the same change, update what describes Masa as web-only: the JSON-LD
   `SoftwareApplication` in `index.html` (`operatingSystem`, and a link to the
   App Store listing now that there is one), the Structured data note in
   this README (it says there is no store listing to cite), `llms.txt`, and
   `assets/og-image.png` if the hero copy changed.
6. By hand: iPhone Safari (banner shows, badge opens the store), desktop
   Chrome (the QR scans to the site_qr link), Android Chrome (web sign-up
   only).

What changes: the hero leads with the badge on iPhone and shows a QR code
beside web sign-up on desktop (decided in the browser from the user agent,
nothing stored or sent; with JavaScript off the badge and sign-up both
show); "Get the app" in the nav; the Smart App Banner meta on every page
but /start and /trying; on those two, the badge in place of "Start free" on iPhone; the app
on /press; and the "On iPhone" line goes.

## Search and sharing

- **Share card.** `assets/og-image.png`, 1200×630, built by
  `scripts/make-og-image.py` from the page's own tokens and self-hosted faces.
  It is generated ahead of time, so **changing the hero copy means re-running
  the script** — otherwise the preview quotes a line the page no longer has.
- **Structured data.** A single JSON-LD `@graph` in the head: `Organization`,
  `WebSite`, `WebPage`, `SoftwareApplication`, and an `ItemList` of the public
  Learn articles and tool outlines. The home page's questions add a second
  script, a `FAQPage`: `scripts/site/blocks/faq.mjs` writes it and the visible
  answers from the same `faq` list in `site.config.json`. `SoftwareApplication` rather than
  `MobileApplication`: Masa is the web app at app.masa.life, and there is no
  verified store listing to cite. Deliberately no `Event` or `Offer`, not even a
  price of 0: prices are in the app only, and a number in structured data is
  the version a search engine quotes.
- **`sitemap.xml`.** This host only. `lastmod` is hand-set. Move it when the
  copy changes, not on every deploy; a `lastmod` that always says "today" is
  one Google stops reading. App URLs are not copied in here: a sitemap is
  supposed to list its own host, and the app's list would go stale the day a
  new article shipped. `robots.txt` also points at
  `https://app.masa.life/sitemap.xml`, which is that list.
- **Public links.** `/reading` links to every Learn article and tool outline
  that was public on 2026-10-19, including the hospital bag list and the birth
  plan. The same URLs are in the ItemList JSON-LD on the homepage and on
  `/reading`. The homepage renders four of them. The Learn index itself
  hides article URLs inside collapsed buttons, so these anchors are how a
  crawler arriving at masa.life reaches them. `/login` is not in the list.
- **Images** are palette-quantised PNGs, not truecolour. The page is flat brand
  colour and two faces, so a 192–256 entry palette is visually identical at
  roughly a quarter of the bytes. Re-exporting an asset from a design tool will
  undo that — quantise it again on the way in.

## Launch phases (retired)

From 17 Sep to 7 Oct 2026 the page dressed itself for one of four launch
phases (`before-waitlist`, `waitlist-open`, `waitlist-closed`, `public-open`):
an inline script in `<head>` set `<html data-charter-phase>` from the clock,
and CSS hid every `data-when` block that did not match.

It was removed on 3 Nov 2026, along with the waitlist form and
`scripts/check-charter-phase.mjs`. The hidden blocks were still in the HTML,
so search engines kept reading and quoting waitlist copy ("Join the Charter
waitlist", "Opens October 8") long after Masa opened. Only the `public-open`
copy remains, as plain markup. Don't bring back hidden alternative copy on
this page: whatever is in the HTML is what a search engine may show.

## Search Console

Nothing in this repo can do this part: verification needs a Google account and
a DNS record, neither of which is in version control. These are the steps, in
order. **Owner:** Bella. **Last validated:** 2026-09-19, walked end to end —
Domain property created, verified by DNS TXT in Cloudflare, sitemap submitted,
first crawl requested. Steps 1–4 are done and are not repeated; step 5 is the
one-week check.

**2026-10-19.** Search Console shows `https://masa.life/` indexed, last
crawled 9 October. The submitted sitemap had been read as 2 pages; this repo
listed 4 (`/`, `/reading`, `/accessibility`, `/privacy`). `noindex` on
`dev.masa.life` is correct and stays in the app. A Google query for `masa.life`
can still surface masalife.com (a different company) above this site, and Bing
currently returns `app.masa.life/login` ("Sign in — Masa") rather than this
page. The login page is not fixed here; that change belongs in masadev.

**2026-10-28.** `/press` is the press kit. The sitemap lists 5 pages. After
this deploys, confirm Search Console re-reads `https://masa.life/sitemap.xml`
as 5.

**2026-12-15.** `/support` is added for App Store Connect. The sitemap lists 6
pages; after it deploys, confirm Search Console re-reads it as 6.

After this deploys, Bella:

1. In the existing Domain property, open Sitemaps and confirm
   `https://masa.life/sitemap.xml` is re-read with 4 pages, not 2. Resubmit
   the same URL if the count stays at 2. Also submit
   `https://app.masa.life/sitemap.xml` if it is not already there — that file
   is the app's list of public articles and tools.
2. URL Inspection → `https://masa.life/` and `https://masa.life/reading` →
   Request indexing. The homepage crawl on 9 October predates the new links.
3. Bing Webmaster Tools: add the domain, verify with a DNS TXT record on `@`
   in Cloudflare (same shape as the Google record; a second TXT, not a
   replacement), and submit `https://masa.life/sitemap.xml`. Do not noindex
   `app.masa.life/login` from this repo.
4. Cloudflare → Security → Bots, on the `masa.life` zone: confirm Bot Fight
   Mode is not challenging Googlebot or Bingbot. The 9 October crawl
   succeeded, so this is a check, not a known block. Leave `dev.masa.life`
   noindexed.

**The property is owned by `admin@masa.life`, with `bella@masa.life` added as
a Full user.** Company account owns it so the property survives any one
person's account; Full lets Bella do everything day to day without being able
to add or remove users. Google sends coverage, manual-action and security
alerts to the owner, so `admin@` is the address that has to reach someone.

Ownership is recoverable rather than precious: verification is by DNS, so
anyone who controls `masa.life`'s DNS can verify a further account, each owner
holding its own TXT record alongside the others. Nothing has to be torn down
to add one.

1. **Create a Domain property**, not a URL-prefix one, at
   [search.google.com/search-console](https://search.google.com/search-console).
   Enter `masa.life` with no scheme and no `www`. A Domain property covers
   `www`, `app.` and `dev.`, and both http and https, as one property — a URL
   prefix property would cover only the exact string and would need a separate
   property per subdomain.
2. **Verify by DNS.** Domain properties support only this method. Google shows
   a `google-site-verification=…` string; add it in Cloudflare under
   `masa.life` → DNS → Records → Add record, type `TXT`, name `@`, content set
   to that whole string. TXT records are not proxied, so the orange cloud does
   not apply. Cloudflare publishes in seconds; click Verify. If it fails, wait
   a few minutes and retry rather than adding a second record.
3. **Submit the sitemap.** Sitemaps → enter the **full URL**,
   `https://masa.life/sitemap.xml` → Submit. It should read "Success" and 1
   discovered URL.

   The relative path `sitemap.xml` is what a *URL-prefix* property wants,
   because that kind of property shows its origin greyed out in front of the
   field. A Domain property covers http, https and every subdomain, so it has
   no single prefix to show and the field starts empty. This step said
   "relative path" until 2026-09-19, which is the URL-prefix instruction
   sitting next to the Domain-property setup in step 1.
4. **Request the first crawl.** URL Inspection → `https://masa.life/` → Request
   Indexing. Without this the first crawl of a brand-new property can take
   days. It is a one-off, not something to repeat on every copy change.
5. **Check back in a week**, under Pages, that `masa.life/` is Indexed and not
   "Discovered — currently not indexed".

Two things to expect once the property exists:

- **`dev.masa.life` will appear in it, but should not be indexed.** masa-app
  sends `X-Robots-Tag: noindex, nofollow` on every dev host
  (`src/lib/securityHeaders.ts`, hosts from `src/lib/devHost.ts`) and serves
  dev no `robots.txt` on purpose, so crawlers can fetch the page and read the
  header. Any dev URL Google indexed before that shipped drops on recrawl; use
  Search Console → Removals to hurry it. Do not add `Disallow: /` for dev
  anywhere, Cloudflare included: a crawler that is not allowed to fetch never
  sees the `noindex`. `docs/reference/environments-and-domains.md` in masa-app
  is the current answer.
- **No verification file or meta tag belongs in this repo.** DNS verification
  needs neither, and a stale `google*.html` or `google-site-verification` meta
  tag left in the page is a small information leak for no benefit.

## Core Web Vitals

`node scripts/measure-vitals.js` re-measures the page: it serves the repo over
loopback with the HTML brotli'd the way Cloudflare serves it, loads it in
Chromium under Slow 4G with a 4x CPU throttle, and prints the median of seven
runs at phone and desktop widths. Needs `npm install playwright`.

As measured, both viewports pass with a lot of room:

| | LCP | CLS |
|---|---|---|
| phone, 390×844 | 300ms | 0.0098 |
| desktop, 1280×800 | 380ms | 0.0008 |
| Google's "good" | under 2500ms | under 0.1 |

Three things worth not re-deriving:

- **The LCP element is the `h1`, not the screenshot beside it.** The screenshot
  looks bigger but is not; on a phone the h1 is a 326×205 block and the image
  renders 326×169, and on desktop the h1 wins too. Optimising for the image is
  optimising the wrong element.
- **Adding `<link rel="preload">` for the fonts makes things worse.** Tried,
  measured over seven runs a side: it cost roughly 80ms of LCP on both
  viewports and moved CLS by 0.0002. `font-display: swap` already paints the h1
  in the fallback serif immediately, so there is no paint waiting on the font,
  and the preload just competes with the document for the same bandwidth. This
  is the obvious-looking change that is wrong; don't re-add it without re-running
  the script.
- **The remaining phone CLS is the font swap**, at about 1.7s: the h1 reflows
  when Cormorant replaces the fallback serif and pushes the CTA row and the
  note under it down. Removing it properly means metric-matched fallbacks
  (`size-adjust`, `ascent-override`) tuned per platform, since the fallback
  serif differs on Windows, macOS and Android. At 0.0098 against a 0.1 budget
  that is not worth the fragility on a page synced by hand from a design canvas.

INP needs nothing: the only script is an `IntersectionObserver` and a submit
handler, with no scroll listeners, and it runs at the end of the body.

## Syncing from Claude Design

This page is synced by hand from a Claude Design canvas (`masa-life/masa-marketing`,
branch `master`, file `index.html`). Claude Design has read-only access to this repo —
it can browse the code but cannot push — so after editing the canvas, its `Masa
Landing.dc.html` export needs to be translated into `index.html` and committed here
manually (the `.dc.html` format and its `support.js`/`image-slot.js` runtime are
editor-only and are not shipped to production).

## Deploy

The site is a Cloudflare **Worker with static assets**, not a Pages project:
`wrangler.jsonc` points `assets` at the repo root, and Workers Builds deploys
`masalife-holding` on every push to `master` (the "Workers Builds" check on a
PR is that build). There is no build step. The one script, `worker/index.mjs`, runs
for `/start` and for addresses with no file.

### How the two hostnames are wired

| Hostname | How it reaches the site |
|---|---|
| `masa.life` | **Custom Domain** on the `masalife-holding` Worker. Cloudflare owns its DNS record. |
| `www.masa.life` | Redirect Rule in the `masa.life` zone: 301 → `https://masa.life` + path, query string kept. |

The Redirect Rule is Rules → Overview → Redirect Rules, matching
`(http.host eq "www.masa.life")`, type Dynamic, expression
`concat("https://masa.life", http.request.uri.path)`. A `www.masa.life/*`
route is still attached to the Worker from the old setup; redirects run
before Workers, so it is never reached and is harmless.

`masalife.co` and `masalife.app` should 301 → `https://masa.life/$1`. They are
defensive holds and should never serve this page themselves.

### Things that went wrong, so they do not go wrong twice

Until 2026-09-23 this was the other way round — `masa.life` redirected to
`www` — while every canonical, `og:url` and sitemap entry said `masa.life`.
Flipping it took the site down for about ten minutes. What was learned:

- **The apex has to be a Custom Domain, not a route.** A route runs the Worker
  in front of whatever the DNS record points at; the apex record pointed at a
  server that does not answer, so when the route did not match, every request
  ended in a **522**. Attaching a Custom Domain needs the old A/AAAA/CNAME
  records for `masa.life` deleted first — only those. MX and TXT records on
  the apex carry email and the Search Console verification; leave them.
- **In the new dashboard the apex is an empty Subdomain field.** "Connect
  domain" → `masa.life` → leave Subdomain blank ("Leave empty for root
  domain").
- **The rule builder's Value box takes a bare hostname** (`www.masa.life`).
  Pasting a whole expression into it produces a rule that silently matches
  nothing. Check the Expression Preview reads `(http.host eq "www.masa.life")`.
- **A route pattern must name the exact hostname — never start it with `*`.**
  `*masa.life/*` matches every host ending in `masa.life`, `app.masa.life`
  included, and for a while it sent the product to this Worker: the app
  showed the marketing homepage and its own pages 404'd. The only route on
  this Worker is `www.masa.life/*`; anything else on `masa.life` belongs to
  another service.
- **Test before you flip.** Carve one path that nobody visits out of the
  existing redirect — e.g. add `and http.request.uri.path ne "/robots.txt"` —
  and confirm that path serves on the target host before moving any traffic.
- **301s are cached by browsers.** Anyone who saw the old apex → www redirect
  may hit a redirect loop until their cache clears; it is not a broken site.

### Checking it

- `https://masa.life/`, `https://masa.life/accessibility` and `https://masa.life/privacy` load with no redirect.
- `https://www.masa.life/accessibility` lands on `https://masa.life/accessibility`.
- `https://masa.life/sitemap.xml` loads with no redirect.
- WHOIS shows **Masa Life, Inc.** as the registrant.

The Worker is still named `masalife-holding`, from when the page lived on the
`.co`. The name is cosmetic and renaming it means recreating the Worker and
re-attaching the domains, so it is left alone deliberately — it is not
evidence of which domain is live.

## Brand tokens

- `#4A4E5A` Slate Warm — wordmark, links
- `#F3EFEA` Warm Mist — background
- `#8FA3BE` / `#B6CAE0` — logo embrace halves
- Cormorant Garamond 500 — wordmark
- Inter 400/500 — body
