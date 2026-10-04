/**
 * Categories on testimonial items, in the { slug, name } shape both sources
 * share. CPT items get theirs from bpbtb_get_testimonial_items(); manual cards
 * get theirs from the Category field on each card.
 */

/**
 * Every category among these items, in the order they first appear,
 * deduplicated by slug. A category with nothing in it would be a button that
 * filters to an empty grid, so the list comes from the items, not a fetch.
 *
 * @param {Array} items Testimonial items.
 * @return {Array} [{ slug, name }]
 */
export const collectCategories = (items = []) => {
  const seen = new Map();

  (Array.isArray(items) ? items : []).forEach((item) => {
    (item?.categories || []).forEach((cat) => {
      if (cat?.slug && !seen.has(cat.slug)) {
        seen.set(cat.slug, { slug: cat.slug, name: cat.name || cat.slug });
      }
    });
  });

  return Array.from(seen.values());
};

const toSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Turn what someone typed in a manual card's Category field into categories.
 * Commas separate them, so "Carcassonne 2026" stays one category.
 *
 * @param {string} text Raw field text.
 * @return {Array} [{ slug, name }]
 */
export const parseCategoryText = (text = "") => {
  const seen = new Set();

  return String(text)
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => ({ slug: toSlug(name), name }))
    .filter((cat) => cat.slug && !seen.has(cat.slug) && seen.add(cat.slug));
};

/**
 * The text a manual card's Category field shows. The raw text is kept on the
 * card so a trailing comma survives while someone is still typing.
 *
 * @param {Object} item Testimonial item.
 * @return {string}
 */
export const categoryText = (item = {}) =>
  "string" === typeof item?.categoryText
    ? item.categoryText
    : (item?.categories || [])
        .map((cat) => cat?.name)
        .filter(Boolean)
        .join(", ");
