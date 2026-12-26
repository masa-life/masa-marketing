// Item 5: member quotes, each with a `visible` flag in site.config.json so
// one can be taken down without touching markup. A hidden quote is left out
// of the HTML entirely; with none visible the whole section goes.
import { esc, indent } from "../html.mjs";

export const testimonials = {
  render(cfg, { pad }) {
    // One quote is a single centered card, not a one-card grid.
    const shown = cfg.testimonials.filter((t) => t.visible === true);
    if (!shown.length) return "";
    const figs = shown
      .map(
        (t) => `    <figure style="margin:0; background:#F3EFEA; border:1px solid #D9D2C7; border-radius:18px; padding:24px; display:flex; flex-direction:column; justify-content:space-between; gap:16px;">
      <blockquote style="margin:0; font-family:'Cormorant Garamond',serif; font-size:21px; line-height:1.4; color:#2f323b;">“${esc(t.quote)}”</blockquote>
      <figcaption style="font-size:12px; letter-spacing:0.08em; text-transform:uppercase; color:#4A4E5A;">${esc(t.caption)}</figcaption>
    </figure>`,
      )
      .join("\n");
    return indent(
      `<div id="voices" class="block" style="padding-top:0;">
  <div style="font-size:12px; letter-spacing:0.14em; text-transform:uppercase; color:#4A4E5A; margin-bottom:10px; text-align:center;">From members</div>
  <h2 style="font-family:'Cormorant Garamond',serif; font-weight:500; font-size:clamp(26px,3vw,36px); margin:0 0 28px; letter-spacing:-0.02em; color:#2f323b; text-align:center;">In their words</h2>
  <div style="${shown.length === 1 ? "max-width:640px; margin:0 auto;" : "display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:20px;"}">
${figs}
  </div>
</div>`,
      pad,
    );
  },
};
