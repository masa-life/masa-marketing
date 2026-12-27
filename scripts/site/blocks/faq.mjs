// The home page's questions. The visible answers and the FAQPage structured
// data come from the same list, so they cannot say different things.
import { esc, indent } from "../html.mjs";

// An answer that changes at launch has a `live` version, used once IOS_LIVE is on.
export function questions(cfg) {
  return cfg.faq.map((x) => ({
    q: x.q,
    a: (cfg.IOS_LIVE && x.live ? x.live : x.a).replaceAll("{iosLaunchDate}", cfg.iosLaunchDate),
  }));
}

export function faqData(cfg) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://masa.life/#faq",
    mainEntity: questions(cfg).map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export const faq = {
  render(cfg, { pad }) {
    const items = questions(cfg)
      .map(({ q, a }) => `    <details>
      <summary>${esc(q)}</summary>
      <p>${esc(a)}</p>
    </details>`)
      .join("\n");
    // "<" is escaped so no answer can close the script element.
    const json = JSON.stringify(faqData(cfg), null, 2).replaceAll("<", "\\u003c");
    return indent(
      `<div id="faq" class="block" style="padding-top:0;">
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
