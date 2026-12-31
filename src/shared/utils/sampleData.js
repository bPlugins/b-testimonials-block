import { useCallback, useRef } from "react";
import { __ } from "@wordpress/i18n";
import { resolveQuotes } from "./reviewSources";

const STARS = [5, 4, 3, 2, 1];
const SAMPLE_RATING = 4.8;
export const SAMPLE_COUNT = 1234;
const SAMPLE_STATS = [5000, 4.9, 98];

const has = (next, keys) => keys.some((key) => key in next);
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
const withoutFlag = (item) => {
  const copy = { ...item };
  delete copy.sample;

  return copy;
};
const isIn = (list, item) =>
  list.some((other) => JSON.stringify(other) === JSON.stringify(withoutFlag(item)));

/**
 * Blocks with several sample items. An item the author has not touched keeps a
 * `sample` flag: it stays in the editor and off the live page.
 */
const REVIEW_SAMPLES = [
  "social-proof-toast",
  "comparison-testimonial-table",
  "case-study-card",
  // Layouts the block patterns insert with sample reviews.
  "masonry",
  "testimonials-hero",
  "default",
  "slider",
  "marquee",
  "list",
];
const ITEM_SAMPLES = [...REVIEW_SAMPLES, "trust-badges"];

// These show testimonials, with or without a rating.
export const showsUnrated = (layout) => REVIEW_SAMPLES.includes(layout);

// The texts a new case study comes with, as saved and as translated.
const CASE_TEXTS = [
  "The customer needed a reliable solution to improve their workflow.",
  "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
  "95% improvement in efficiency and customer satisfaction.",
];
export const caseSampleTexts = () => [
  __("The customer needed a reliable solution to improve their workflow.", "b-testimonials-block"),
  __("It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout", "b-testimonials-block"),
  __("95% improvement in efficiency and customer satisfaction.", "b-testimonials-block"),
];
export const isSampleSection = ({ content } = {}) =>
  [...CASE_TEXTS, ...caseSampleTexts()].includes(content);

const isSampleItem = (layout, item) =>
  !!item?.sample ||
  ("case-study-card" === layout &&
    (!item?.sections || item.sections.some(isSampleSection)));

// A new item is a sample too, in blocks that keep samples off the live page.
export const newItemFlag = ({ sample, layout }) =>
  undefined !== sample && ITEM_SAMPLES.includes(layout) ? { sample: true } : {};

const markSampleItems = (next, { sample, items = [] }) => {
  const samples = items.filter((item) => sample || item.sample).map(withoutFlag);
  const added = next.items.length > items.length;
  if (!samples.length && !added) {
    return next;
  }

  const marked = next.items.map((item) =>
    (added && item.sample) || isIn(samples, item)
      ? { ...item, sample: true }
      : withoutFlag(item),
  );

  return marked.every((item) => item.sample)
    ? { ...next, items: marked.map(withoutFlag), sample: true }
    : { ...next, items: marked, sample: false };
};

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

// Whether some items are the author's own and others are still samples.
export const hasSampleItems = ({ sample, items, layout }) =>
  false === sample && !!items?.some((item) => isSampleItem(layout, item));

// A block saved before 1.0.8 that shows visitors a sample review or figure.
// The same check as bpbtb_block_shows_samples() in PHP.
export const showsOldSamples = (attributes = {}) => {
  const { texts = [], noTexts = [], summary = [], stats = [], badges = [], trust = [], saved } = window.bpbtbSamples || {};
  const { sample, dataSource, layout, items = [], rating, count, badgeCount } = attributes;

  if (undefined !== sample) {
    return false;
  }

  if ("verified-buyer-badge" === layout) {
    return !attributes.badgeTitle && !attributes.badgeDesc;
  }
  if ("trust-badges" === layout) {
    return (
      !!items.length && items.every(({ title, subtitle }) => trust.includes(`${title}|${subtitle}`))
    );
  }
  // A video card without a video plays the sample one.
  if ("video-testimonials" === layout) {
    return items.some((item) => item.sample && !item.videoUrl);
  }

  // With no saved testimonial yet, these fill in sample figures.
  if ("cpt" === dataSource) {
    if (saved || ("star-rating-bars" !== layout && attributes.badgeScore)) {
      return false;
    }
    if ("rating-summary" !== layout) {
      return (
        ("review-badge-widget" === layout && !Number(attributes.liveScore)) ||
        ("star-rating-bars" === layout &&
          ![1, 2, 3, 4, 5].some((star) => attributes[`star${star}Count`]))
      );
    }
  }

  if ("rating-summary" === layout) {
    return summary.some((pair) => pair[0] === Number(rating) && pair[1] === Number(count));
  }
  if ("testimonial-stats" === layout) {
    return !!items.length && items.every(({ number }) => stats.includes(Number(number)));
  }

  if (badges.includes(badgeCount)) {
    return !Number(attributes.liveScore);
  }
  if (noTexts.includes(layout)) {
    return false;
  }

  // Without its own score or quotes this badge shows the average of its items.
  if (
    "review-badge-widget" === layout &&
    (attributes.badgeScore ||
      Number(attributes.liveScore) ||
      ("quotes" === attributes.displayMode && resolveQuotes(attributes).length))
  ) {
    return false;
  }

  return items.some(({ reviewText }) => {
    const text = String(reviewText || "").trim().toLowerCase();

    return texts.some((own) => own && text.startsWith(own.toLowerCase()));
  });
};

// The author keeps the samples as real content. A video card needs its flag to play the sample.
export const keepSamples = (attributes) =>
  "video-testimonials" !== attributes.layout && hasSampleItems(attributes)
    ? { sample: undefined, items: attributes.items.map(withoutFlag) }
    : { sample: undefined };

// setAttributes that ends the sample as soon as the author sets a figure.
export const useOwnNumbers = (attributes, setAttributes) => {
  const latest = useRef(attributes);
  latest.current = attributes;

  return useCallback(
    (next) => {
      const { sample, layout } = latest.current;

      if (ITEM_SAMPLES.includes(layout)) {
        const mark = undefined !== sample && next.items && !("sample" in next);
        setAttributes(mark ? markSampleItems(next, latest.current) : next);
        return;
      }

      const own = sample && (END_SAMPLE[layout] || endOnItems)(next, latest.current);

      setAttributes(own ? { ...next, ...own, sample: false } : next);
    },
    [setAttributes],
  );
};
