import { ROLES } from "./visualControls";

// Names from before 1.0.8. A site that had the plugin by then may use them in its own CSS,
// so there every element keeps its old name beside the new one. Our own styles use the new
// names only, and a new site gets nothing else.
export const ID_PREFIX = "bpbtbTestimonialsDir-";
const OLD_ID_PREFIX = "btbTestimonialsDir-";

// PHP prints both only on a site with the old names.
export const hasOldNames = (el) => el.classList.contains("bTestimonials");
export const idPrefixOf = (el) => (el.id.startsWith(OLD_ID_PREFIX) ? OLD_ID_PREFIX : ID_PREFIX);

// These had no prefix at all.
const PLAIN =
  /^bpbtb-(authorImg|body|bottom|deg|footer|icon|img|info|layoutSection|name|rating|reviewText|right|rightQuote|single|top|ba-(wrap|sizer|before|after|label|label-before|label-after|handle|handle-line|handle-grip)|video-(item|frame|embed-container|play|meta)|videos-grid|logos-grid|logo-item|badges-grid|badge-(item|icon|text|subtitle)|has-surface|has-ratio|labels-top|pause-on-hover|active|theme_\d|default)$/;
const ARRANGEMENT = /^bpbtb-as-(.+)$/;
const RENAMED = {
  "bpbtb-testimonials": "bTestimonials",
  "bpbtb-testimonials-main": "bTestimonialsMainBlock",
  "bpbtb-badge-item-title": "badge-title",
  "bpbtb-badge-score": "score",
  "bpbtb-badge-stars": "stars",
  "bpbtb-badge-count": "count",
};
const SECOND_NAME = {
  "bpbtb-before-after": "bBeforeAfter",
  "bpbtb-client-logos": "bClientLogos",
  "bpbtb-testimonial-form": "bTestimonialForm",
  "bpbtb-testimonial-stats": "bTestimonialStats",
  "bpbtb-trust-badges": "bTrustBadges",
  "bpbtb-video-testimonials": "bVideoTestimonials",
  "bpbtb-expand-btn": "expandBtn",
  "bpbtb-ts-grid": "stats-grid",
  "bpbtb-ts-item": "stat-item",
  "bpbtb-ts-value": "stat-value",
  "bpbtb-ts-prefix": "stat-prefix",
  "bpbtb-ts-number": "stat-number",
  "bpbtb-ts-suffix": "stat-suffix",
  "bpbtb-ts-label": "stat-label",
  "bpbtb-marquee-track": "marquee-track",
  "bpbtb-marquee-group": "marquee-group",
  "bpbtb-marquee-group-dupe": "marquee-group-dupe",
  "bpbtb-marquee-item": "marquee-item",
};

const oldNamesOf = (name) => {
  if (PLAIN.test(name)) {
    return [name.slice("bpbtb-".length)];
  }
  if (ARRANGEMENT.test(name)) {
    return [name.replace(ARRANGEMENT, "$1-layout")];
  }
  return [RENAMED[name] || name.replace("bpbtb", "btb"), SECOND_NAME[name]];
};

const addTo = (el) => {
  const missing = [...el.classList]
    .filter((name) => /^bpbtb[-A-Z]/.test(name))
    .flatMap(oldNamesOf)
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

// Variables that had no prefix at all.
const PLAIN_VARIABLES = {
  "--bpbtb-item-accent": "--accent",
  "--bpbtb-ba-grip-size": "--ba-grip",
  ...Object.fromEntries(
    "ba-divider-w ba-label-gap ba-label-size ba-radius col-gap row-gap cols-d cols-t cols-m grid-width-d grid-width-t grid-width-m grid-margin-left grid-margin-right logo-h pos"
      .split(" ")
      .map((name) => [`--bpbtb-${name}`, `--${name}`]),
  ),
};
// For an element inside the block that the site's own CSS gives a value.
const PLAIN_INSIDE = `:where([id^="${OLD_ID_PREFIX}"]) * { ${Object.entries(PLAIN_VARIABLES)
  .map(([name, old]) => `${name}: var(${old}, inherit);`)
  .join(" ")} }`;
// The stylesheet sets this one itself, so it has to win over a value set around the block.
const LABEL_GAP = `.bpbtb-before-after .bpbtb-ba-wrap { --ba-label-gap: 12px; }
	[id^="${OLD_ID_PREFIX}"] .bpbtb-ba-wrap.bpbtb-ba-wrap { --bpbtb-ba-label-gap: var(--ba-label-gap); }
	@media (max-width: 480px) { .bpbtb-before-after .bpbtb-ba-wrap { --ba-label-gap: 8px; } }`;

/**
 * On a site with the old names, set the variables of an element under their old names and
 * read them from there, as withOldVariables() does for the styles.
 *
 * @param {Object} style Variables of the element.
 * @return {Object} Style for the element.
 */
export const withOldStyle = (style) =>
  window.bpbtbOldNames || document.querySelector(".bTestimonials")
    ? Object.fromEntries(
        Object.entries(style).flatMap(([name, value]) => {
          const old = PLAIN_VARIABLES[name];

          return [
            [old, value],
            [name, `var(${old})`],
          ];
        }),
      )
    : style;

/**
 * The colors and widths a site may set in its own CSS, for withOldVariables() to give
 * their old names. One that is not set keeps the value around it.
 *
 * @param {string} idPrefix Start of the block's id.
 * @param {string} blockEl  Selector of the block.
 * @return {string} Block styles, empty on a new site.
 */
export const roleVariables = (idPrefix, blockEl) =>
  OLD_ID_PREFIX === idPrefix
    ? `${blockEl}, ${blockEl} * { ${Object.values(ROLES)
        .map(({ cssVar }) => `${cssVar}: inherit;`)
        .join(" ")} }
		:where(${blockEl}) { --btb-accent: #146ef5; }`
    : "";

/**
 * On a site with the old names, set each CSS variable under its old name and read it from
 * there, so the site's own CSS wins or loses against the block as it did before.
 *
 * @param {string} css      Block styles.
 * @param {string} idPrefix Start of the block's id.
 * @return {string} Block styles.
 */
export const withOldVariables = (css, idPrefix) =>
  OLD_ID_PREFIX === idPrefix
    ? css.replace(/--bpbtb-([\w-]+):\s*([^;{}!"']+)(?=;)/g, (_, name, value) =>
        "inherit" === value
          ? `--bpbtb-${name}: var(--btb-${name}, inherit)`
          : `--btb-${name}: ${value}; --bpbtb-${name}: var(--btb-${name})`,
      ) + PLAIN_INSIDE + LABEL_GAP
    : css;
