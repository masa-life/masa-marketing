// "Compare plans", under the prices: closed by default, real <details>, so it
// needs no JavaScript. Rows come from site.config.json; prices come from the
// plans themselves. Charter is not a column: it has its own panel.
import { esc } from "../html.mjs";

const cell = (v) => {
  if (v === true) return "Yes";
  if (v === false) return `<span aria-hidden="true">–</span><span class="sr-only">Not included</span>`;
  return esc(v);
};

export function compareTable(cfg) {
  const { columns, rows, note } = cfg.pricing.compare;
  const plans = columns.map((id) => {
    const p = cfg.pricing.plans.find((x) => x.id === id);
    if (!p) throw new Error(`pricing.compare: no plan "${id}"`);
    return p;
  });
  const price = (p) => (p.per === "forever" ? p.price : `${p.price}${p.per}`);
  const body = rows.map((r) => {
    const missing = columns.filter((id) => !(id in r));
    if (missing.length) throw new Error(`pricing.compare "${r.label}": nothing for ${missing.join(", ")}`);
    return `        <tr><th scope="row">${esc(r.label)}</th>${columns.map((id) => `<td>${cell(r[id])}</td>`).join("")}</tr>`;
  });
  return `<details class="letter compare">
    <summary><span>Compare plans</span></summary>
    <div class="compare-scroll" role="region" aria-label="Compare plans" tabindex="0">
      <table>
        <thead>
        <tr><td></td>${plans.map((p) => `<th scope="col">${esc(p.name)}<span>${esc(price(p))}</span></th>`).join("")}</tr>
        </thead>
        <tbody>
${body.join("\n")}
        </tbody>
      </table>
    </div>
    <p class="compare-note">${esc(note)}</p>
  </details>`;
}
