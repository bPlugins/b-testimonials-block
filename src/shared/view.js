import { createRoot } from "@wordpress/element";
import TestimonialsView from "./Components/Common/TestimonialsView";
import { withoutStyleRequests } from "./utils/cssSafe";
import { hasOldNames, idPrefixOf, keepOldClasses } from "./utils/oldClasses";

let googleRating;

// One request, however many Google badges the page has.
const loadGoogleRating = () => {
  googleRating =
    googleRating ||
    fetch(window.bpbtbGoogleRating)
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));

  return googleRating;
};

// A synced pattern or shortcode used twice prints the same id twice. The first
// block keeps it, the others get a number, so labels and styles stay their own.
const withOwnId = (el, attributes) => {
  if (!attributes.cId || document.getElementById(el.id) === el) {
    return attributes;
  }

  let number = 2;
  while (document.getElementById(`${el.id}-${number}`)) {
    number++;
  }
  el.id += `-${number}`;

  return { ...attributes, cId: `${attributes.cId}-${number}` };
};

/**
 * Shared frontend renderer for every testimonials block.
 *
 * All blocks output a root element with the `.bpbtb-testimonials` class plus a
 * `data-attributes` JSON payload (with CPT items already resolved server-side).
 * The attribute is removed after mount, so if more than one block's view script
 * runs on the same page the second pass safely skips initialised elements.
 */
export const initTestimonials = (selector = ".bpbtb-testimonials, .bTestimonials") => {
  document.querySelectorAll(selector).forEach((el) => {
    if (!el.dataset.attributes) {
      return;
    }

    let attributes;
    try {
      attributes = withOwnId(el, withoutStyleRequests(JSON.parse(el.dataset.attributes)));
    } catch (err) {
      // One damaged block must not stop the others on the page.
      return;
    }

    // A page cached before 1.0.8 has the old name only.
    el.classList.add("bpbtb-testimonials");
    if (hasOldNames(el)) {
      keepOldClasses(el);
    }

    const idPrefix = idPrefixOf(el);
    const root = createRoot(el);
    root.render(<TestimonialsView attributes={attributes} idPrefix={idPrefix} />);

    el.removeAttribute("data-attributes");

    // A string only when PHP printed it, never an element with that id.
    if (attributes.liveFetch && "string" === typeof window.bpbtbGoogleRating) {
      loadGoogleRating().then((live) =>
        root.render(<TestimonialsView attributes={{ ...attributes, ...live }} idPrefix={idPrefix} />),
      );
    }
  });
};

// Auto-initialise once the DOM is ready.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => initTestimonials());
} else {
  initTestimonials();
}
