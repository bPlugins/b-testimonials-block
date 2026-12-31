// Translated texts here hold a little markup (strong, code, em). A translation
// is text from outside the plugin, so only those tags are kept before it is
// printed as HTML.
const ALLOWED = ["STRONG", "B", "EM", "I", "CODE"];

// Read from the prototype: a <form> with a field named "childNodes" or "tagName"
// answers with that field instead.
const childrenOf = (node) => Array.from(Object.getOwnPropertyDescriptor(Node.prototype, "childNodes").get.call(node));
const typeOf = (node) => Object.getOwnPropertyDescriptor(Node.prototype, "nodeType").get.call(node);
const tagOf = (node) => Object.getOwnPropertyDescriptor(Element.prototype, "tagName").get.call(node);

const clean = (node, doc) => {
  const out = [];
  childrenOf(node).forEach((child) => {
    if (typeOf(child) === Node.TEXT_NODE) {
      out.push(doc.createTextNode(child.textContent));
    } else if (typeOf(child) === Node.ELEMENT_NODE) {
      const inner = clean(child, doc);
      if (ALLOWED.includes(tagOf(child))) {
        const el = doc.createElement(tagOf(child));
        inner.forEach((n) => el.appendChild(n));
        out.push(el);
      } else if (!["SCRIPT", "STYLE"].includes(tagOf(child))) {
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
