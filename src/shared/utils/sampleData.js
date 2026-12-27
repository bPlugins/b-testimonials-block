import { useCallback, useRef } from "react";

const STARS = [5, 4, 3, 2, 1];

// The figures block.json puts in a new block.
const SAMPLE_RATING = 4.8;
export const SAMPLE_COUNT = 1234;
const SAMPLE_STATS = [5000, 4.9, 98];

const has = (next, keys) => keys.some((key) => key in next);

/**
 * What an edit adds to a new block once the author sets its main figure: the
 * sample ends, and the sample figures not edited yet are cleared, so they
 * cannot reach the page next to a real one. null keeps the sample.
 */
const END_SAMPLE = {
  "rating-summary": (next, { rating, count }) =>
    has(next, ["rating", "badgeScore"])
      ? {
          rating: SAMPLE_RATING === rating ? 0 : rating,
          count: SAMPLE_COUNT === count ? 0 : count,
          ...next,
        }
      : null,
  "testimonial-stats": (next) =>
    next.items?.some(({ number }) => !SAMPLE_STATS.includes(number))
      ? {
          items: next.items.map((item) =>
            SAMPLE_STATS.includes(item.number) ? { ...item, number: "" } : item,
          ),
        }
      : null,
  "review-badge-widget": (next) =>
    has(next, ["badgeScore", "manualQuotes"]) ? next : null,
  "verified-buyer-badge": (next) =>
    has(next, ["badgeTitle", "badgeDesc"]) ? next : null,
  "star-rating-bars": (next) =>
    has(next, ["items", ...STARS.map((star) => `star${star}Count`)])
      ? next
      : null,
};
const endOnItems = (next) => ("items" in next ? next : null);

// Rating or reviews read from a connected platform. Never saved in the block.
const hasLiveReview = ({ liveScore, liveReviews }) =>
  !!Number(liveScore) || !!liveReviews?.length;

/**
 * Whether a block still shows only the figures it was inserted with.
 *
 * `sample` is saved on new blocks only. Blocks published before it existed
 * have no value and keep showing what they always did.
 *
 * @param {Object} attributes Block attributes.
 * @param {number} total      Testimonials the block is showing.
 * @return {boolean} True when nothing in the block is the site's own.
 */
export const isSampleData = (attributes = {}, total = 0) => {
  if (undefined === attributes.sample || hasLiveReview(attributes)) {
    return false;
  }

  return "cpt" === attributes.dataSource ? !total : !!attributes.sample;
};

// setAttributes that ends the sample as soon as the author sets a figure.
export const useOwnNumbers = (attributes, setAttributes) => {
  const latest = useRef(attributes);
  latest.current = attributes;

  return useCallback(
    (next) => {
      const { sample, layout } = latest.current;
      const own = sample && (END_SAMPLE[layout] || endOnItems)(next, latest.current);

      setAttributes(own ? { ...next, ...own, sample: false } : next);
    },
    [setAttributes],
  );
};
