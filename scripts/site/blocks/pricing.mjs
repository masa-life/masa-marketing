// Item 4: the pricing section. Web prices from docs/specs/pricing.md in
// masa-app, read from site.config.json so they are written in one place.
// No JSON-LD Offer, on purpose (README, "Structured data").
import { esc, indent } from "../html.mjs";

// On a phone each plan is a short row (.plan in index.html): name and detail on
// the left, prices on the right. Wider, it is the card it always was.
const card = (p) => {
  const alt = p.alt ? `\n    <p class="plan-alt">${esc(p.alt)}</p>` : "";
  const detail = p.detail ? `\n    <p class="plan-detail">${esc(p.detail)}</p>` : "";
  const link = p.href ? `\n    <a class="plan-link" href="${esc(p.href)}">${esc(p.linkText)}</a>` : "";
  return `  <li class="plan">
    <h3>${esc(p.name)}</h3>
    <p class="plan-price"><span>${esc(p.price)}</span> <span class="plan-per">${esc(p.per)}</span></p>${alt}${detail}${link}
  </li>`;
};

export const pricing = {
  render(cfg, { pad }) {
    // The note compares web and iPhone prices, so it waits for the iPhone app:
    // before launch there is no iPhone price to compare (review round 1, #1).
    const note = cfg.IOS_LIVE && cfg.pricing.note
      ? `\n  <p style="font-size:14px; color:#4A4E5A; margin:28px 0 0; text-align:center;">${esc(cfg.pricing.note)}</p>`
      : "";
    return indent(
      `<div id="pricing" style="max-width:1160px; margin:0 auto; padding:72px 32px 0;">
  <div style="font-size:12px; letter-spacing:0.14em; text-transform:uppercase; color:#4A4E5A; margin-bottom:10px; text-align:center;">Pricing</div>
  <h2 style="font-family:'Cormorant Garamond',serif; font-weight:500; font-size:clamp(26px,3vw,36px); margin:0 0 36px; letter-spacing:-0.02em; color:#2f323b; text-align:center;">Plans and prices</h2>
  <ul class="plans">
${cfg.pricing.plans.map(card).join("\n")}
  </ul>${note}
</div>`,
      pad,
    );
  },
};
