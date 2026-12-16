// Escaping for text that comes from site.config.json.
export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Indent every non-empty line of a block by `pad`.
export function indent(text, pad) {
  return text
    .split("\n")
    .map((l) => (l ? pad + l : l))
    .join("\n");
}
