// Item 4: the pricing section. Web prices from docs/specs/pricing.md in
// masa-app, read from site.config.json so they are written in one place.
// No JSON-LD Offer, on purpose (README, "Structured data").
import { esc, indent } from "../html.mjs";

const card = (p) => {
  const alt = p.alt ? `\n    <p style="font-size:14px; color:#3A3A3A; margin:0;">${esc(p.alt)}</p>` : "";
  const link = p.href
    ? `\n    <a href="${esc(p.href)}" style="align-self:flex-start; margin-top:auto; font-size:14px; font-weight:500; color:#4A4E5A; border:1px solid #4A4E5A; padding:10px 18px; border-radius:22px; min-height:44px; box-sizing:border-box; display:inline-flex; align-items:center;">${esc(p.linkText)}</a>`
    : "";
  return `  <li style="margin:0; background:#FAF8F5; border:1px solid #D9D2C7; border-radius:18px; padding:24px; display:flex; flex-direction:column; gap:8px;">
    <h3 style="font-family:'Cormorant Garamond',serif; font-weight:500; font-size:24px; margin:0; color:#2f323b;">${esc(p.name)}</h3>
    <p style="margin:0; color:#2f323b;"><span style="font-family:'Cormorant Garamond',serif; font-size:34px; line-height:1.1;">${esc(p.price)}</span> <span style="font-size:14px; color:#4A4E5A;">${esc(p.per)}</span></p>${alt}${p.detail ? `\n    <p style="font-size:14px; color:#4A4E5A; margin:0; line-height:1.5;">${esc(p.detail)}</p>` : ""}${link}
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
  <ul style="list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:16px;">
${cfg.pricing.plans.map(card).join("\n")}
  </ul>${note}
</div>`,
      pad,
    );
  },
};
