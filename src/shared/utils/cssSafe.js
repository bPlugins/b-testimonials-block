/**
 * Block attributes made safe to write into a <style> element.
 *
 * Style.js builds its CSS by putting attribute values straight into rules, and
 * block attributes are not checked inside their values. A colour saved as
 * `red;} body{display:none} .x{` would close its rule and restyle the whole
 * page. Without `{`, `}` and `;` a value cannot leave its own declaration, and
 * without quotes or an open bracket it cannot swallow the rules after it, and
 * without comment markers it cannot hide the rules after it. No real colour,
 * size, font or gradient needs any of them. `url(` and `image-set(` go too, so a
 * value cannot make a visitor's browser call another site, and so does the
 * backslash that could spell them with escapes. Background images are stored
 * as plain addresses and get their `url()` in Style.
 *
 * Only the copy handed to Style is cleaned. Everything else still reads the
 * saved attributes as they are.
 */

const UNSAFE = /[{};<>\\"']|\/\*|\*\/|(url|image-set|image)\s*\(/gi;

// An open bracket hides everything after it from the browser.
const closeBrackets = (value) => {
  let open = 0;
  const balanced = [...value].every((char) => {
    open += "(" === char ? 1 : ")" === char ? -1 : 0;
    return open >= 0 && "[" !== char && "]" !== char;
  });

  return balanced && !open ? value : value.replace(/[()[\]]/g, "");
};

// Repeated, because removing one match can join the text around it into another.
const strip = (value) => {
  const next = value.replace(UNSAFE, "");
  return next === value ? closeBrackets(value) : strip(next);
};

const clean = (value) => {
  if ("string" === typeof value) {
    return strip(value);
  }

  if (Array.isArray(value)) {
    return value.map(clean);
  }

  if (value && "object" === typeof value) {
    const out = {};

    Object.keys(value).forEach((key) => {
      out[key] = clean(value[key]);
    });

    return out;
  }

  return value;
};

/**
 * @param {Object} attributes Block attributes.
 * @return {Object} A cleaned copy.
 */
export const cssSafeAttributes = (attributes) => clean(attributes || {});

// Attribute names whose values can end up in an inline `style`.
const STYLE_KEY = /color|bg|accent|track|surface|radius|gap|width|height|size|columns|align|speed|style|shadow/i;
export const CAN_LOAD = /(url|image-set|image)\s*\(|\\/i;

/**
 * For the front end, where some values also go straight into inline styles:
 * style settings lose anything that could load a file. Text and addresses are
 * left as saved.
 */
export const withoutStyleRequests = (value, isStyle = false) => {
  if ("string" === typeof value) {
    return isStyle && CAN_LOAD.test(value) ? strip(value) : value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => withoutStyleRequests(item, isStyle));
  }

  if (value && "object" === typeof value) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withoutStyleRequests(item, isStyle || STYLE_KEY.test(key))]),
    );
  }

  return value;
};

/**
 * A colour for an SVG `fill` or an inline background, which do not go through
 * Style.
 *
 * @param {string} color
 * @return {string}
 */
export const safeColor = (color) => withoutStyleRequests(color, true);

/**
 * An id for use in a selector: letters, digits, _ and - only. Anything else
 * (a space, a comma) could add a second selector that reaches outside the
 * block.
 *
 * @param {string} id
 * @return {string}
 */
export const cssSafeId = (id) =>
  "string" === typeof id ? id.replace(/[^A-Za-z0-9_-]/g, "") : "";
