// Class names from before 1.0.8. Sites may use them in their own CSS, so every
// element keeps its old name beside the new one. Our own styles use the new names only.
const RENAMED = {
  "bpbtb-testimonials": "bTestimonials",
  "bpbtb-testimonials-main": "bTestimonialsMainBlock",
};
const SECOND_NAME = {
  "bpbtb-before-after": "bBeforeAfter",
  "bpbtb-client-logos": "bClientLogos",
  "bpbtb-testimonial-form": "bTestimonialForm",
  "bpbtb-testimonial-stats": "bTestimonialStats",
  "bpbtb-trust-badges": "bTrustBadges",
  "bpbtb-video-testimonials": "bVideoTestimonials",
};

const addTo = (el) => {
  const missing = [...el.classList]
    .filter((name) => /^bpbtb[-A-Z]/.test(name))
    .flatMap((name) => [RENAMED[name] || name.replace("bpbtb", "btb"), SECOND_NAME[name]])
    .filter((name) => name && !el.classList.contains(name));

  if (missing.length) {
    el.classList.add(...missing);
  }
};

const addInside = (el) => {
  addTo(el);
  el.querySelectorAll('[class*="bpbtb"]').forEach(addTo);
};

/**
 * Keep the old class names on a block, also when it renders again.
 *
 * @param {Element} root Block element.
 * @return {Function} Stops it.
 */
export const keepOldClasses = (root) => {
  addInside(root);

  const observer = new window.MutationObserver((changes) =>
    changes.forEach(({ type, target, addedNodes }) =>
      "attributes" === type
        ? addTo(target)
        : addedNodes.forEach((node) => 1 === node.nodeType && addInside(node)),
    ),
  );
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => observer.disconnect();
};
