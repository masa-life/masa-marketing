// The pages ads open: /treatment and /trying. They share one look, one header, one
// footer and one script, all here, so a fix to one reaches both. What a page
// says, and any style of its own, is in its HTML file.
//
// `key` names the page's section in site.config.json and its folder under
// assets/; `campaign` is its App Store campaign, so installs from each page
// are counted apart.
import { indent } from "../html.mjs";
import { SIGNUP } from "../signup.mjs";

export const AD_PAGES = {
  "treatment.html": { key: "treatment", campaign: "treatment_page" },
  "trying.html": { key: "trying", campaign: "trying_page" },
};

const STYLE = `<style>
  @font-face {
    font-family: 'Cormorant Garamond';
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url('/assets/fonts/cormorant-garamond-500-latin.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
  }
  @font-face {
    font-family: 'Cormorant Garamond';
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url('/assets/fonts/cormorant-garamond-500-latin-ext.woff2') format('woff2');
    unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
  }
  @font-face {
    font-family: 'Inter';
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url('/assets/fonts/inter-400-latin.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
  }
  @font-face {
    font-family: 'Inter';
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url('/assets/fonts/inter-400-latin-ext.woff2') format('woff2');
    unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
  }
  @font-face {
    font-family: 'Inter';
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url('/assets/fonts/inter-500-latin.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
  }
  @font-face {
    font-family: 'Inter';
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url('/assets/fonts/inter-500-latin-ext.woff2') format('woff2');
    unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
  }

  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    background: #F3EFEA;
    color: #3A3A3A;
    font-family: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.6;
    text-align: center;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  a { color: #4A4E5A; text-decoration: none; font-weight: 500; }
  a:focus-visible { outline: 2px solid #4A4E5A; outline-offset: 2px; }
  ::selection { background: #A9BED6; }
  .wrap { max-width: 560px; margin: 0 auto; padding: 0 24px; }

  .brand { display: flex; align-items: center; justify-content: center; gap: 10px; padding-top: 24px; }
  .wordmark { display: flex; justify-content: space-between; width: 82px; font-family: 'Cormorant Garamond', serif; font-size: 19px; color: #4A4E5A; }
  .tagline { display: block; font-size: 8px; color: #4A4E5A; letter-spacing: 0.05em; white-space: nowrap; width: 82px; margin-top: -4px; }

  /* Logo, headline, sub-line and button fit in the first 660px of a
     390px-wide phone: what is left of 844 once the browser draws its bars. */
  h1 { font-family: 'Cormorant Garamond', serif; font-weight: 500; letter-spacing: -0.02em; font-size: clamp(38px, 10.5vw, 52px); line-height: 1.08; margin: 44px 0 18px; color: #2f323b; text-wrap: balance; }
  .sub { font-size: 17px; margin: 0 0 28px; text-wrap: pretty; }
  .actions { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .cta { display: inline-flex; align-items: center; justify-content: center; min-height: 54px; width: 100%; max-width: 342px; padding: 0 28px; border-radius: 27px; background: #4A4E5A; color: #FAF8F5; font-size: 17px; }
  .cta:hover { background: #2f323b; }
  .start-web { align-items: center; justify-content: center; min-height: 44px; font-size: 15px; }
  .note { font-size: 14px; margin: 12px 0 0; color: #4A4E5A; }

  .screens { display: grid; gap: 48px; margin-top: 64px; }
  figure { margin: 0; }
  figure img { display: block; width: 260px; max-width: 100%; height: auto; margin: 0 auto; }
  figcaption { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 26px; line-height: 1.25; color: #2f323b; margin-top: 18px; text-wrap: balance; }
  .plans { font-size: 15px; margin: 48px 0 28px; text-wrap: pretty; }
  .founder { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 22px; line-height: 1.25; color: #2f323b; margin: 20px 0 0; text-wrap: balance; }

  footer { margin-top: 64px; border-top: 1px solid #D9D2C7; padding: 24px 0 32px; }
  .season { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 20px; color: #4A4E5A; margin: 0 0 4px; }
  .footer-links { display: flex; justify-content: center; gap: 12px; }
  .footer-links a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px; font-size: 14px; font-weight: 400; }
</style>`;

const BRAND = `<div class="brand" role="img" aria-label="Masa">
  <img src="/assets/masa-icon.png" alt="" width="40" height="40" style="object-fit:contain;" />
  <span aria-hidden="true">
    <span class="wordmark"><span>M</span><span>A</span><span>S</span><span>A</span></span>
    <span class="tagline">Every Season Yours</span>
  </span>
</div>`;

const FOOTER = `<footer>
  <div class="wrap">
    <p class="season">Every season, yours.</p>
    <nav class="footer-links" aria-label="Legal">
      <a href="/privacy">Privacy</a>
      <a href="https://app.masa.life/terms">Terms</a>
      <a href="/support">Support</a>
    </nav>
  </div>
</footer>`;

// A page with `untagged` in site.config.json ({ source, campaign }) counts a
// visit that carries no utm_ tag at all as that link, so its bare address is
// the link's short form. A link with any tag of its own is left as it is.
// `links` picks the page's sign-up buttons.
const script = (untagged, links = "a[data-signup]") => `<!--
  Passes the link's utm_source and utm_campaign, and nothing else, on to
  sign-up, for the app to count as daily totals. If the address has only one
  of them, or with JavaScript off, the link stays plain sign-up. The app
  decides which names it accepts.${untagged ? `

  A visit with no utm_ tag at all counts as the ${untagged.source} link
  "${untagged.campaign}": the bare address is that link's short form.` : ""}

  Then tells the app this page was opened, with the same two values and no
  cookies, once per tab (masa.life/privacy, "Counting visits from our
  posts"). The tab keeps only a "1". If it cannot keep that, or the request
  fails, nothing is counted and the page works the same. text/plain, so the
  browser sends no extra preflight request.
-->
<script>
  (function () {
    if (!window.URLSearchParams) return;
    var here = new URLSearchParams(location.search);
    var source = here.get("utm_source");
    var campaign = here.get("utm_campaign");
${untagged ? `    var tagged = false;
    here.forEach(function (_value, name) { if (/^utm_/i.test(name)) tagged = true; });
    if (!tagged) {
      source = ${JSON.stringify(untagged.source)};
      campaign = ${JSON.stringify(untagged.campaign)};
    }
` : ""}    if (!source || !campaign) return;
    var tags = "&utm_source=" + encodeURIComponent(source) + "&utm_campaign=" + encodeURIComponent(campaign);
    var links = document.querySelectorAll(${JSON.stringify(links)});
    for (var i = 0; i < links.length; i++) links[i].setAttribute("href", links[i].getAttribute("href") + tags);
    try {
      if (sessionStorage.getItem("masa.start_counted")) return;
      sessionStorage.setItem("masa.start_counted", "1");
      fetch("https://app.masa.life/api/public/campaign-landing", {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ source: source, campaign: campaign })
      }).catch(function () {});
    } catch (e) {}
  })();
</script>`;

const block = (text) => ({ render: (_cfg, { pad }) => indent(text, pad) });

export const adStyle = block(STYLE);
export const adBrand = block(BRAND);
export const adFooter = block(FOOTER);

// The main page counts the links we post to it, such as masa.life/ig (the
// Instagram bio, _redirects), the same way. A visit with no tags is not counted.
export const homeScript = block(script(undefined, `a[href="${SIGNUP}"]`));

// The app drops any other name without saying so (masa-app src/lib/campaignLink.ts).
const SOURCES = ["instagram", "tiktok", "facebook", "x", "email", "other"];
const CAMPAIGN = /^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?$/;
const HEALTH = /(^|-)(loss|ivf|ttc|pregnancy|postpartum|miscarriage|fertility)(-|$)/;
const countable = ({ source, campaign }) =>
  SOURCES.includes(source) && typeof campaign === "string" && CAMPAIGN.test(campaign) && !HEALTH.test(campaign);

export const adScript = {
  render(cfg, { pad, page }) {
    const { key } = AD_PAGES[page];
    const untagged = cfg[key].untagged;
    if (untagged && !countable(untagged)) {
      throw new Error(`site.config.json ${key}.untagged needs a source the app counts and a campaign of lowercase letters, numbers and hyphens, with no health topic`);
    }
    return indent(script(untagged), pad);
  },
};
