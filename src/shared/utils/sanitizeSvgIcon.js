/**
 * The icon picker stores a raw SVG markup string, rendered through
 * dangerouslySetInnerHTML. The stored attribute is free-form (reachable via
 * the block's Code Editor / REST regardless of what the picker offers), so it
 * is reduced to a safe SVG-only allowlist first. Parsed as XML so
 * case-sensitive attributes like `viewBox` survive; event handlers, `style`,
 * `href`/`xlink:href`, <script>, <foreignObject>, <use> etc. are dropped.
 */
import { CAN_LOAD } from "./cssSafe";

const ALLOWED_TAGS = new Set([
  "svg", "path", "g", "circle", "rect", "line", "polyline", "polygon", "ellipse",
]);

const ALLOWED_ATTRS = new Set([
  "viewbox", "width", "height", "fill", "stroke", "stroke-width",
  "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "transform",
  "fill-rule", "clip-rule", "opacity", "fill-opacity", "stroke-opacity",
  "stroke-miterlimit",
  "d", "points", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "y1", "x2", "y2",
]);

// A gradient in the same page is the only address a colour may point to.
const LOCAL_REF = /^\s*url\(\s*["']?#[\w-]+["']?\s*\)\s*$/i;

// Read from the prototype: a <form> with a field named "childNodes" or "tagName"
// answers with that field instead.
const childrenOf = (node) => Array.from(Object.getOwnPropertyDescriptor(Node.prototype, "childNodes").get.call(node));
const typeOf = (node) => Object.getOwnPropertyDescriptor(Node.prototype, "nodeType").get.call(node);
const tagOf = (node) => Object.getOwnPropertyDescriptor(Element.prototype, "tagName").get.call(node).toLowerCase();
const attrsOf = (node) => Array.from(Object.getOwnPropertyDescriptor(Element.prototype, "attributes").get.call(node));

const copyAllowedAttrs = (source, target) => {
  attrsOf(source).forEach((attr) => {
    if (!ALLOWED_ATTRS.has(attr.name.toLowerCase())) return;
    if (!CAN_LOAD.test(attr.value) || LOCAL_REF.test(attr.value)) {
      target.setAttribute(attr.name, attr.value);
    }
  });
};

const sanitizeChildren = (sourceNode, doc) => {
  const out = [];
  childrenOf(sourceNode).forEach((child) => {
    if (typeOf(child) !== 1) return;
    const tag = tagOf(child);
    if (!ALLOWED_TAGS.has(tag)) return;
    const clean = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    copyAllowedAttrs(child, clean);
    sanitizeChildren(child, doc).forEach((n) => clean.appendChild(n));
    out.push(clean);
  });
  return out;
};

export const sanitizeSvgIcon = (svg) => {
  if (!svg || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return "";
  }

  let parsed;
  try {
    parsed = new DOMParser().parseFromString(String(svg), "image/svg+xml");
  } catch (err) {
    return "";
  }

  if (parsed.querySelector("parsererror")) return "";

  const root = parsed.documentElement;
  if (!root || tagOf(root) !== "svg") return "";

  const wrapper = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  copyAllowedAttrs(root, wrapper);
  sanitizeChildren(root, document).forEach((n) => wrapper.appendChild(n));

  return new XMLSerializer().serializeToString(wrapper);
};

export default sanitizeSvgIcon;
