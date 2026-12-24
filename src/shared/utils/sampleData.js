import { useCallback } from "react";

const STARS = [5, 4, 3, 2, 1];

const NUMBER_KEYS = [
  "items",
  "rating",
  "count",
  "badgeScore",
  "badgeCount",
  ...STARS.map((star) => `star${star}Pct`),
  ...STARS.map((star) => `star${star}Count`),
];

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
  if (undefined === attributes.sample) {
    return false;
  }

  return "cpt" === attributes.dataSource ? !total : !!attributes.sample;
};

// setAttributes that ends the sample as soon as one of the figures is edited.
export const useOwnNumbers = (sample, setAttributes) =>
  useCallback(
    (next) =>
      setAttributes(
        sample && NUMBER_KEYS.some((key) => key in next)
          ? { ...next, sample: false }
          : next,
      ),
    [sample, setAttributes],
  );
