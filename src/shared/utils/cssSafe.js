/**
 * Block attributes made safe to write into a <style> element.
 *
 * Style.js builds its CSS by putting attribute values straight into rules, and
 * block attributes are not checked inside their values. A colour saved as
 * `red;} body{display:none} .x{` would close its rule and restyle the whole
 * page. Without `{`, `}` and `;` a value cannot leave its own declaration, and
 * without comment markers it cannot hide the rules after it. No real colour,
 * size, font or gradient needs any of them. `url(` and `image-set(` go too, so a
 * value cannot make a visitor's browser call another site, and so does the
 * backslash that could spell them with escapes. Background images are stored
 * as plain addresses and get their `url()` in Style.
 *
 * Only the copy handed to Style is cleaned. Everything else still reads the
 * saved attributes as they are.
 */

const UNSAFE = /[{};<>\\]|\/\*|\*\/|(url|image-set|image)\s*\(/gi;

// Repeated, because removing one match can join the text around it into another.
const strip = (value) => {
  const next = value.replace(UNSAFE, "");
  return next === value ? value : strip(next);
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
