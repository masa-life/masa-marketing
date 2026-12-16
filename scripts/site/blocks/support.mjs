// Item 6: masa.life/support, the App Store Connect Support URL.
//
// Member support happens in the app's Help, signed in (Bella, 15 Dec 2026).
// support.email is for anyone else; support.hours and support.crisis are
// left out while null. The crisis block is copied, never written
// here: config holds it as { heading, paragraphs[] } in plain text.
import { esc, indent } from "../html.mjs";

// A number that only works in the US. The page is read anywhere, so the
// crisis block says "your local emergency number" instead.
export const US_ONLY_NUMBER = /\b(911|988)\b|1-?800/;

export const support = {
  render(cfg, { pad }) {
    const { email, hours, crisis } = cfg.support;
    const parts = [];
    // Support is for members, inside the app, where we know who is writing.
    // The address is for everyone else: someone not yet a member, or a member
    // who can't sign in.
    parts.push(`<h2>Members</h2>
<p>Sign in and write to us from <a href="https://app.masa.life/help">Help in the app</a>. A person reads every message${hours ? ` during support hours, ${esc(hours)},` : ""} and replies by email.</p>`);
    if (email) {
      parts.push(`<h2>Not a member yet, or can't sign in?</h2>
<p>Email <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>`);
    }
    if (crisis) {
      parts.push(`<section class="crisis" aria-labelledby="crisis-heading">
  <h2 id="crisis-heading">${esc(crisis.heading)}</h2>
${crisis.paragraphs.map((p) => `  <p>${esc(p)}</p>`).join("\n")}
</section>`);
    }
    return indent(parts.join("\n"), pad);
  },
};
