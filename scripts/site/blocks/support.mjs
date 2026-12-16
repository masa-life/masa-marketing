// Item 6: masa.life/support, the App Store Connect Support URL.
//
// support.email, support.hours and support.crisis wait on Bella's answer;
// each is left out while null. The crisis block is copied, never written
// here: config holds it as { heading, paragraphs[] } in plain text.
import { esc, indent } from "../html.mjs";

// A number that only works in the US. The page is read anywhere, so the
// crisis block says "your local emergency number" instead.
export const US_ONLY_NUMBER = /\b(911|988)\b|1-?800/;

export const support = {
  render(cfg, { pad }) {
    const { email, hours, crisis } = cfg.support;
    const parts = [];
    if (email) {
      const read = hours ? ` A person reads during support hours, ${esc(hours)}.` : "";
      parts.push(`<h2>Write to us</h2>
<p>Email <a href="mailto:${esc(email)}">${esc(email)}</a>.${read} Tell us what happened and on which device, and we will reply by email.</p>`);
    }
    parts.push(`<h2>Help inside Masa</h2>
<p>Signed in, you can write to us from <a href="https://app.masa.life/help">Help in the app</a>. Your message reaches the same people.</p>`);
    if (crisis) {
      parts.push(`<section class="crisis" aria-labelledby="crisis-heading">
  <h2 id="crisis-heading">${esc(crisis.heading)}</h2>
${crisis.paragraphs.map((p) => `  <p>${esc(p)}</p>`).join("\n")}
</section>`);
    }
    return indent(parts.join("\n"), pad);
  },
};
