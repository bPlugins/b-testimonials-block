/**
 * Returns a CSS `url("...")` value for `value` only when it is an http(s)
 * URL (or a site-relative one); anything else -- javascript:, data:text/html,
 * etc. -- yields undefined. Quotes, backslashes, angle brackets and control
 * characters are stripped so the value can't leave the url("") string.
 */
export const safeCssUrl = (value) => {
  if (!value || typeof value !== "string") return undefined;
  try {
    const parsed = new URL(
      value,
      typeof window !== "undefined" ? window.location.href : undefined,
    );
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return undefined;
    }
  } catch (err) {
    return undefined;
  }
  // eslint-disable-next-line no-control-regex
  const cleaned = value.replace(/["'\\<>\u0000-\u001f]/g, "");
  return cleaned ? `url("${cleaned}")` : undefined;
};

export default safeCssUrl;
