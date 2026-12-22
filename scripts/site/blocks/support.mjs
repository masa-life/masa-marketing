// Item 6: masa.life/support, the App Store Connect Support URL.
//
// Member support happens in the app's Help, signed in. support.memberEmail
// is for a member who can't sign in, support.email for anyone else. No
// crisis block on this page (Bella, 15 Dec 2026); hours are left off.
import { esc, indent } from "../html.mjs";

export const support = {
  render(cfg, { pad }) {
    const { email, memberEmail, hours } = cfg.support;
    const parts = [];
    // Support is for members, inside the app, where we know who is writing
    // (Bella, 15 Dec 2026). A member who can't sign in writes to the support
    // inbox; anyone not yet a member writes to hello@.
    const locked = memberEmail
      ? ` Can't sign in? Email <a href="mailto:${esc(memberEmail)}">${esc(memberEmail)}</a> from the address on your account.`
      : "";
    parts.push(`<h2>Members</h2>
<p>Sign in and write to us from <a href="https://app.masa.life/help">Help in the app</a>. A person reads every message${hours ? ` during support hours, ${esc(hours)},` : ""} and replies by email.${locked}</p>`);
    if (email) {
      parts.push(`<h2>Not a member yet?</h2>
<p>Questions about Masa: email <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>`);
    }
    return indent(parts.join("\n"), pad);
  },
};
