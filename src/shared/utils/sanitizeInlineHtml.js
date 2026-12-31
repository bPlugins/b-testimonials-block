/**
 * Testimonial name / designation / review fields are edited through RichText,
 * so they legitimately hold a little inline formatting (<strong>, <em>, ...).
 * The stored value is a free-form string though -- reachable by any
 * Contributor through the block's Code Editor or REST, and entity-encoded
 * payloads survive wp_kses -- so it is reduced to a small inline allowlist
 * before being rendered with dangerouslySetInnerHTML. The string is parsed,
 * rebuilt keeping only allowlisted tags, and every attribute is dropped.
 */
const ALLOWED_TAGS = new Set([
  "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "DEL",
  "MARK", "SMALL", "SUB", "SUP", "BR", "SPAN",
]);

// The formats the editor toolbar offers on these fields: only the ones that
// survive the list above. A link or a colour would show in the editor and be
// dropped on the page.
export const INLINE_FORMATS = [
  "core/bold",
  "core/italic",
  "core/strikethrough",
  "core/subscript",
  "core/superscript",
];

// Read from the prototype: a <form> with a field named "childNodes" or "tagName"
// answers with that field instead.
const childrenOf = (node) => Array.from(Object.getOwnPropertyDescriptor(Node.prototype, "childNodes").get.call(node));
const typeOf = (node) => Object.getOwnPropertyDescriptor(Node.prototype, "nodeType").get.call(node);
const tagOf = (node) => Object.getOwnPropertyDescriptor(Element.prototype, "tagName").get.call(node);

const sanitizeNode = (sourceNode, doc) => {
  const out = [];
  childrenOf(sourceNode).forEach((child) => {
    if (typeOf(child) === Node.TEXT_NODE) {
      out.push(doc.createTextNode(child.textContent));
      return;
    }
    if (typeOf(child) !== Node.ELEMENT_NODE) {
      return;
    }
    const sanitizedChildren = sanitizeNode(child, doc);
    if (ALLOWED_TAGS.has(tagOf(child))) {
      const clean = doc.createElement(tagOf(child));
      sanitizedChildren.forEach((n) => clean.appendChild(n));
      out.push(clean);
    } else if (!["SCRIPT", "STYLE"].includes(tagOf(child))) {
      sanitizedChildren.forEach((n) => out.push(n));
    }
  });
  return out;
};

export const sanitizeInlineHtml = (html) => {
  if (!html) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return "";
  }
  const parsed = new DOMParser().parseFromString(String(html), "text/html");
  const wrapper = document.createElement("div");
  sanitizeNode(parsed.body, document).forEach((n) => wrapper.appendChild(n));
  return wrapper.innerHTML;
};

export default sanitizeInlineHtml;
