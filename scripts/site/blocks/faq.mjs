// The home page's questions. The visible answers and the FAQPage structured
// data come from the same list, so they cannot say different things.
import { esc, indent } from "../html.mjs";

export function faqData(cfg) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://masa.life/#faq",
    mainEntity: cfg.faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

// An answer can carry one link: `link.text` is words already in the answer, so
// the visible text stays the same as the structured data's.
function answer({ q, a, link }) {
  if (!link) return esc(a);
  const parts = a.split(link.text);
  if (parts.length !== 2) throw new Error(`faq "${q}": "${link.text}" is not in the answer once`);
  return `${esc(parts[0])}<a href="${esc(link.href)}">${esc(link.text)}</a>${esc(parts[1])}`;
}

export const faq = {
  render(cfg, { pad }) {
    const items = cfg.faq
      .map((x) => `    <details>
      <summary>${esc(x.q)}</summary>
      <p>${answer(x)}</p>
    </details>`)
      .join("\n");
    // "<" is escaped so no answer can close the script element.
    const json = JSON.stringify(faqData(cfg), null, 2).replaceAll("<", "\\u003c");
    return indent(
      `<div id="faq" class="block">
  <h2>Questions</h2>
  <div class="faq">
${items}
  </div>
  <script type="application/ld+json">
${indent(json, "    ")}
  </script>
</div>`,
      pad,
    );
  },
};
