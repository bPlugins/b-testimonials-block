/**
 * Whether one testimonial passes the filter bar: the picked category and the
 * search words. Shared by the front end (TestimonialsView) and the manual
 * source editor preview (useManualPreview), so both hide the same cards.
 *
 * @param {Object}  item              Testimonial item.
 * @param {Object}  filter
 * @param {string}  filter.category   Picked category slug, "" for All.
 * @param {string}  filter.search     What was typed in the search box.
 * @param {boolean} filter.showFilter Whether the category buttons are on.
 * @param {boolean} filter.showSearch Whether the search box is on.
 * @return {boolean}
 */
export const itemMatches = (
  item,
  { category = "", search = "", showFilter = false, showSearch = false } = {},
) => {
  if (showFilter && category) {
    const inCat = (item?.categories || []).some((cat) => cat?.slug === category);

    if (!inCat) {
      return false;
    }
  }

  const needle = String(search).trim().toLowerCase();

  if (showSearch && needle) {
    // Name, role, company and the review itself. Someone searching "acme"
    // means the company as readily as the review body.
    const haystack = [item?.name, item?.deg, item?.company, item?.reviewText]
      .filter(Boolean)
      .join(" ")
      // Review text is stored as HTML; tags must not be searchable or "div"
      // would match everything.
      .replace(/<[^>]*>/g, " ")
      .toLowerCase();

    if (!haystack.includes(needle)) {
      return false;
    }
  }

  return true;
};
