// Translated texts here hold a little markup (strong, code, em). A translation
// is text from outside the plugin, so only those tags are kept before it is
// printed as HTML.
const ALLOWED = ["STRONG", "B", "EM", "I", "CODE"];

const clean = (node, doc) => {
  const out = [];
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out.push(doc.createTextNode(child.textContent));
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const inner = clean(child, doc);
      if (ALLOWED.includes(child.tagName)) {
        const el = doc.createElement(child.tagName);
        inner.forEach((n) => el.appendChild(n));
        out.push(el);
      } else if (!["SCRIPT", "STYLE"].includes(child.tagName)) {
        out.push(...inner);
      }
    }
  });
  return out;
};

export const safeHtml = (html) => {
  if (!html || typeof DOMParser === "undefined") return html || "";
  const parsed = new DOMParser().parseFromString(String(html), "text/html");
  const wrap = document.createElement("div");
  clean(parsed.body, document).forEach((n) => wrap.appendChild(n));
  return wrap.innerHTML;
};
