import { __, _n, sprintf } from "@wordpress/i18n";
import { InspectorControls, BlockControls } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { decodeEntities } from "@wordpress/html-entities";
import {
  PanelBody,
  PanelRow,
  TabPanel,
  TextControl,
  SelectControl,
  RangeControl,
  __experimentalUnitControl as UnitControl,
  __experimentalNumberControl as NumberControl,
  Button,
  Dashicon,
  ToolbarGroup,
  ToolbarButton,
  TextareaControl,
  __experimentalBoxControl as BoxControl,
  ToggleControl,
  Spinner,
} from "@wordpress/components";
import { produce } from "immer";

// Settings Components
import IconSettings from "./IconSettings";
import BadgeScorePanel from "./BadgeScorePanel";
import BadgeLogoPanel from "./BadgeLogoPanel";
import RatingSourcePanel from "./RatingSourcePanel";
import {
  GENERIC_BADGE_LAYOUT,
  platformSupportsQuotes,
} from "../../../utils/reviewSources";
import ColorsPanel from "./ColorsPanel";
import FaqStylePanel from "./FaqStylePanel";
import GradientBorderPanel from "./GradientBorderPanel";
import ItemCards from "./ItemCards";
import PollStylePanel from "./PollStylePanel";
import PopupModalPanel from "./PopupModalPanel";
import SizeSpacingPanel from "./SizeSpacingPanel";
import SpeechBubblePanel from "./SpeechBubblePanel";
import FilterBarPanel from "./FilterBarPanel";
import SearchBoxPanel from "./SearchBoxPanel";
import AvatarCircleControls from "./AvatarCircleControls";
import { AVATAR_CIRCLE_LAYOUTS } from "../../../utils/avatarCircle";
import ShowMorePanel from "./ShowMorePanel";
import ShowMoreStylePanel from "./ShowMoreStylePanel";
import { categoryText, parseCategoryText } from "../../../utils/categories";
import Label from "../../../../../../bpl-tools/Components/Label/Label";
import { ColorControl } from "../../../../../../bpl-tools/Components/ColorControl/ColorControl";
import { InlineDetailMediaUpload } from "../../../../../../bpl-tools/Components/MediaControl/MediaControl";
import Typography from "../../../../../../bpl-tools/Components/Typography/Typography";
import Device from "../../../../../../bpl-tools/Components/Device/Device";
import BorderControl from "../../../../../../bpl-tools/Components/Deprecated/BorderControl/BorderControl";
import ShadowControl from "../../../../../../bpl-tools/Components/Deprecated/ShadowControl/ShadowControl";

import { gearIcon } from "../../../../../../bpl-tools/utils/icons";
import { tabController } from "../../../../../../bpl-tools/utils/functions";
import {
  emUnit,
  perUnit,
  pxUnit,
} from "../../../../../../bpl-tools/utils/options";

import { checkTheme } from "../../.././utils/functions";
import { useDeviceKey } from "../../../utils/usePreviewDevice";
import {
  rendersReviewText,
  resolveArrangement,
  supportsArrangement,
  supportsShowMore,
} from "../../../utils/layoutFeatures";
import {
  getLayoutControls,
  SCORED_BADGE_LAYOUTS,
  BRAND_LOGO_LAYOUTS,
  TYPO_PANEL_LABELS,
} from "../../../utils/layoutControls";
import { getVisualControls, ROLE_LABELS } from "../../../utils/visualControls";
import { boxForDevice, setBoxForDevice } from "../../../utils/responsiveBox";
import { DEFAULT_AVATAR } from "../../../utils/defaultAvatar";
import { newItemFlag } from "../../../utils/sampleData";
import {
  arrangementOpt,
  generalStyleTabs,
  themeOpt,
} from "./../../../utils/options";
import BlockSwitcher from "../../Common/BlockSwitcher";
import { syncGoogleFonts } from "../../../utils/googleFonts";

const Settings = ({
  attributes = {},
  setAttributes,
  updateItem,
  activeIndex,
  setActiveIndex,
  clientId,
  currentBlockName,
  // Both come from Edit.js, which already fetches the platform's live figures
  // for the canvas. Passed down rather than fetched again here: one request per
  // block, and the sidebar cannot end up quoting a different score from the
  // preview beside it.
  badgePlatform = "",
  liveReview = {},
  // From Edit.js, which runs the CPT preview request: { updating, count }, or
  // null for manual cards. Shown under Content Source so a change made here
  // is confirmed here, even when the block itself is scrolled out of view.
  cptStatus = null,
}) => {
  syncGoogleFonts();
  const {
    columns = { desktop: 3, tablet: 2, mobile: 1 },
    columnGap = "30px",
    rowGap = "40px",
    // Block Width, Card Height, Block Margin and Card Margin are read by
    // SizeSpacingPanel rather than here -- see the panel it renders below.
    // Not `degDivider` directly: an untouched value arrives as `[]` rather than
    // `{}` -- block.json's empty-object default becomes an empty PHP array on the
    // way to the client and re-encodes as an array. `[].length` is 0, so the
    // Length slider read itself as 0 while the divider was drawing at the
    // stylesheet's 34px. Normalised where it is read, as Style.js does before
    // emitting the rule.
    degDivider: degDividerRaw = {},
    marquee = {},
    toast = {},
    pauseInEditor = false,
    layout = "default",
    theme = "default",
    items = [],
    elements: rawElements = {},
    background = "#0000",
    padding = { top: "10px", right: "15px", bottom: "10px", left: "15px" },
    shadow = {},
    border = {
      width: "1px",
      style: "solid",
      color: "#0575e6",
      side: "all",
      radius: "3px",
    },
    image = { width: 50, height: 50 },
    imgBorder = {
      width: "1px",
      style: "solid",
      color: "#0575e6",
      side: "all",
      radius: "50%",
    },
    nameTypo = {},
    nameColor = "#000",
    degTypo = {},
    degColor = "#7B7B7B",
    textTypo = {},
    textColor = "#000",
    starSize,
    expandedTypo = {},
    expandColor = "",
    expandHoverColor = "",
    starIconColor = "#FF8C02",
    textLength = 120,
    grid2Bg = "#f9f8f8",
    grid2Padding = {},
    grid2Border = {},
    slider = {
      height: 500,
      autoPlay: true,
      mouseWheel: true,
      navigation: true,
    },
    dataSource = "manual",
    showFilter = false,
    filterStyle = {},
    showSearch = false,
    filterAllLabel = "",
    searchPlaceholder = "",
    query = {},
  } = attributes || {};

  // See the note on the destructured name above.
  const degDivider = Array.isArray(degDividerRaw) ? {} : degDividerRaw || {};

  // Same PHP round trip can hand the border back as `[]`; the Avatar Circle
  // controls spread it, so they need a plain object.
  const imgBorderValue =
    imgBorder && "object" === typeof imgBorder && !Array.isArray(imgBorder)
      ? imgBorder
      : {};

  const elements = {
    img: true,
    name: true,
    deg: true,
    reviewText: true,
    icon: true,
    ...(rawElements || {}),
  };

  // The editor's own preview device, not a switch of our own. Every device
  // switch in the sidebar reads it, so they all agree with each other and with
  // the canvas -- the local `useState` this replaces let a panel say Tablet
  // while the preview stayed on Desktop, which meant the control was editing a
  // value the canvas was not showing.
  const device = useDeviceKey();

  // Testimonial categories, for pinning a CPT-sourced block to one of them.
  // Only requested once the block reads from the CPT.
  const testimonialCategories = useSelect(
    (select) =>
      "cpt" === dataSource
        ? select("core").getEntityRecords("taxonomy", "testimonial_category", {
            per_page: -1,
            hide_empty: false,
            context: "view",
            orderby: "name",
            order: "asc",
          })
        : null,
    [dataSource],
  );
  const pinnedCategory = query?.category || "";
  const categoryOptions = [
    { label: __("All categories", "b-testimonials-block"), value: "" },
    ...(testimonialCategories || []).map((term) => ({
      label: `${decodeEntities(term.name)} (${term.count})`,
      value: term.slug,
    })),
  ];
  // A saved category that was since deleted or renamed still shows as picked,
  // so an empty block is explained instead of the select jumping to "All".
  if (
    pinnedCategory &&
    Array.isArray(testimonialCategories) &&
    !testimonialCategories.some((term) => term.slug === pinnedCategory)
  ) {
    categoryOptions.push({
      label: sprintf(
        /* translators: %s: category slug */
        __("%s (not found)", "b-testimonials-block"),
        pinnedCategory,
      ),
      value: pinnedCategory,
    });
  }
  const {
    speed: marqueeSpeed = 30,
    direction: marqueeDirection = "left",
    pauseOnHover: marqueePauseOnHover = true,
  } = marquee && "object" === typeof marquee ? marquee : {};

  const { speed: toastSpeed = 4, pauseOnHover: toastPauseOnHover = false } =
    toast && "object" === typeof toast ? toast : {};

  const {
    autoPlay = true,
    autoPlayDelay = 3,
    mouseWheel = true,
    navigation = true,
    loop = true,
    // Undefined until touched, so each arrangement keeps its own preset.
    coverRotate,
    coverDepth,
    coverScale,
    visibleSides = 1,
    cardWidth = "",
    // Arrow styling. Left undefined on purpose so Style.js emits nothing and
    // Swiper's own defaults stand until the user actually picks something.
    navSize,
    navOffset,
    navColor,
    navHoverColor,
    navBg,
    navHoverBg,
    navBorder,
    navShadow,
    // The three that were fixed in Slider.js and the stylesheet: how far apart
    // the coverflow pushes its cards, whether Swiper paints its own depth
    // shadows, and how far the side cards fade. All undefined until touched, so
    // each arrangement keeps the look it ships with.
    coverStretch,
    slideShadows = false,
    sideOpacity,
  } = slider && typeof slider === "object" ? slider : {};

  const singleItemBlocks = [
    "verified-buyer-badge",
    "trust-badges",
    "testimonial-form",
    "user-feedback-poll",
    "google-review-badge",
    "capterra-review-badge",
    "facebook-review-badge",
    "trustpilot-review-badge",
    "g2-review-badge",
    "review-badge-widget",
    "rating-summary",
    "star-rating-bars",
    "before-after",
    "testimonial-stats",
    "comparison-testimonial-table",
    "faq-testimonial-accordion",
  ];
  const isSingleTestimonial =
    layout === "single" || layout === "testimonials-single";
  const isSingleItemBlock =
    singleItemBlocks.includes(layout) || isSingleTestimonial;
  const isCaseStudy = layout === "case-study-card";
  // The only layout that plays a per-card media file, so the upload below is
  // scoped to it rather than added to every testimonial card.
  const isAudio = layout === "audio-testimonials";
  // review-badge-widget and google-review-badge are the only two layouts with
  // a "Review quotes" display mode (see reviewSources.js's
  // PLATFORMS_WITH_QUOTES); every other layout leaves displayMode undefined,
  // so this stays false for them without needing its own layout check.
  //
  // Live quotes also require the resolved platform to still support them: on
  // the generic widget, `displayMode` stays "quotes" if a visitor picks
  // Google, switches to quotes, then changes Platform to one of the four that
  // don't have it -- Layout.js already falls back to the badge in that case
  // (no liveReviews to show), so the sidebar has to fall back with it rather
  // than keep hiding the Icon panel and renaming Badge Title/Review Count for
  // a badge that is back on screen.
  //
  // Manual quotes need no such platform check: `manualQuotes` is typed in by
  // hand for whichever platform is picked -- Facebook, Trustpilot, G2 and
  // Capterra included, none of which ever supports live quotes -- so Manual
  // mode alone is enough to count as quotes display, same as
  // RatingSourcePanel's isQuotesMode.
  const isQuoteDisplay =
    "quotes" === attributes.displayMode &&
    ("manual" === (attributes.ratingSource || "live") ||
      platformSupportsQuotes(badgePlatform));

  // Whether this block's card list can be rearranged, and which arrangement is
  // currently in effect (falling back to `layout` for posts saved before the
  // attribute existed).
  const canArrange = supportsArrangement(layout);
  const arrangement = resolveArrangement(attributes);
  const isSliderArrangement = ["slider", "slider-3d", "coverflow"].includes(
    arrangement,
  );
  // The two that run Swiper's coverflow engine and so have 3D numbers to tune.
  const is3DArrangement = ["slider-3d", "coverflow"].includes(arrangement);

  // The Name and Designation panels are two shared roles rather than two card
  // parts, so on the review badges -- where they style a badge heading and a
  // review count -- they are titled for what they actually move. Every other
  // layout falls through to the card's own wording.
  const typoLabels = TYPO_PANEL_LABELS[layout] || {};
  // In Review quotes mode these two panels no longer style a badge heading and
  // a review count -- their Color control (the only part of them that still
  // does anything, via the shared --bpbtb-title/--bpbtb-muted variables) repaints
  // the reviewer's name and the review's timestamp on every quote card.
  const nameLabel = isQuoteDisplay
    ? __("Reviewer Name", "b-testimonials-block")
    : typoLabels.name || __("Name", "b-testimonials-block");
  const degLabel = isQuoteDisplay
    ? __("Review Time", "b-testimonials-block")
    : typoLabels.deg || __("Designation", "b-testimonials-block");

  // The excerpt cut and the Expand/Less toggle belong to the review text, so
  // they follow whether the layout prints it -- not how many items it shows.
  const hasExcerpt =
    rendersReviewText(layout) && elements?.reviewText !== false;

  // Which of the shared panels this layout can actually act on. Everything
  // below reads this instead of asking `isSingleItemBlock` how many
  // testimonials the layout shows, which was never the same question -- see
  // utils/layoutControls.js for what each flag is derived from.
  // Attributes are passed so a control whose target depends on the item count
  // can be hidden while there is nothing for it to act on -- the hero's Columns
  // before a third testimonial exists. See utils/layoutControls.js.
  const controls = getLayoutControls(layout, attributes);

  // The Card panel's Background and Border, and the Colors panel's Card Surface
  // and Border Color, were two controls over one pixel.
  //
  // Style.js emits the Card values as the fallback inside `var(--bpbtb-surface,
  // ...)` and `var(--bpbtb-border, ...)`, so whenever the palette role was set the
  // Card control silently stopped doing anything. Measured across the 22 blocks
  // that offer both: on 14 the two land on the exact same element, and on the
  // rest the palette reaches that element and more (the avatar list's thumb
  // ring, the card stack's nav buttons, the poll's number buttons). So there was
  // never a pixel only the Card control could reach -- just a second control
  // that lost.
  //
  // Mirroring the two came first and fixed the losing, but two dials over one
  // value is its own problem: clearing from the Colors panel read as a broken
  // reset, and every doc page had to explain both names for one colour. So where
  // this panel renders a Card box the Card control is now the only control --
  // `cardRoles` below is handed to the Colors panel to drop. It still reads the
  // palette role, so it shows what is on screen, and still writes both, so old
  // posts that only carry `background` keep painting and the palette keeps
  // reaching the extra elements the Card rule alone cannot (that thumb ring,
  // those nav buttons).
  //
  // Blocks with their own editor render the Colors panel without a Card panel --
  // the play button on the video block, the before/after labels -- so nothing is
  // excluded there and the palette stays the only home.
  //
  // Border style, side and radius have no palette role at all and stay purely
  // the Card panel's.
  const paletteControls = getVisualControls(layout, attributes);
  const paletteRoles = paletteControls.map((c) => c.attr);
  const ownsSurface = paletteRoles.includes("surfaceColor");
  const ownsBorderColor = paletteRoles.includes("borderColor");
  const ownsBorderWidth = paletteRoles.includes("borderWidth");

  const cardRoles = controls.cardBox
    ? ["surfaceColor", "borderColor", "borderWidth"]
    : [];

  // A role can be named for what it paints on this layout -- the quote box's
  // surface is the start of a gradient, not a flat card back. Taking over the
  // control means taking over that name too, or consolidating would cost the
  // accuracy the palette labels were written for.
  const cardBackgroundLabel =
    ROLE_LABELS[layout]?.surfaceColor ||
    __("Background Color", "b-testimonials-block");

  // Cleared from the Colors panel means unset, not "transparent": getPaletteCSS
  // skips an empty value, so the Card value is what paints again and is what
  // this control has to show.
  const isSet = (v) => undefined !== v && null !== v && "" !== v;

  const cardBackgroundValue =
    ownsSurface && isSet(attributes.surfaceColor)
      ? attributes.surfaceColor
      : background;

  const setCardBackground = (val) =>
    setAttributes(
      ownsSurface
        ? { background: val, surfaceColor: val }
        : { background: val },
    );

  const cardBorderValue = {
    ...border,
    ...(ownsBorderColor && isSet(attributes.borderColor)
      ? { color: attributes.borderColor }
      : {}),
    ...(ownsBorderWidth && isSet(attributes.borderWidth)
      ? { width: `${attributes.borderWidth}px` }
      : {}),
  };

  // The palette stores a bare number of pixels; the Border control a CSS length.
  // `parseInt` was reading "2em" as 2 -- and now that this is the only control,
  // a value it mis-parses has nothing left to correct it -- so only a genuine
  // px (or unitless) length syncs.
  const pxLengthOf = (length) => {
    const match = /^\s*(-?[\d.]+)\s*(?:px)?\s*$/.exec(String(length ?? ""));
    return match ? Math.round(parseFloat(match[1])) : null;
  };

  const setCardBorder = (val) => {
    const next = { border: val };

    if (ownsBorderColor) {
      next.borderColor = val?.color;
    }
    if (ownsBorderWidth) {
      // Switching to em clears the palette width rather than leaving the last px
      // figure behind it: a stale `--bpbtb-border-width` would paint the elements
      // only the palette reaches at a width the author has moved off.
      const px = pxLengthOf(val?.width);
      next.borderWidth = null === px ? undefined : px;
    }

    setAttributes(next);
  };

  // Whether a card part is rendered, for the style panel that goes with it.
  // A part switched off in the Elements panel needs no typography -- but only
  // where that toggle is honoured, otherwise the part is always on the page.
  const rendersPart = (part) =>
    !controls.elements.includes(part) || false !== elements?.[part];

  // The Review Text panel holds the rating colour too, and the two do not
  // always travel together: the timeline, hero and card stack draw their stars
  // inline (so the colour applies) while their review text is styled by the
  // stylesheet (so the typography does not reach it).
  // Quote cards print the review's own words as `.bpbtb-quote-text`, which
  // neither `controls.textStyle` nor `rendersPart("reviewText")` know about --
  // both describe the classic card's excerpt, not a role a review badge ever
  // had before "Review quotes" gave it one. `textTypo`/`textColor` already
  // exist on both blocks' block.json (every layout gets them) and were dead
  // weight here until now: nothing rendered `.bpbtb-single .bpbtb-reviewText` for a badge
  // to read them from.
  const hasTextStyle =
    (controls.textStyle && rendersPart("reviewText")) || isQuoteDisplay;
  // Of the seven card themes only Theme 4 renders no rating icon, so on that one
  // both the Elements toggle and the star colour have nothing to act on. Checked
  // across all seven components rather than assumed.
  const themeHasRating = "theme_4" !== theme;

  const hasRatingColor =
    controls.ratingIcon && rendersPart("icon") && themeHasRating;

  // The same consolidation the Card box got, for the four text roles.
  //
  // The Colors panel's Headings, Secondary Text, Body Text and Rating Stars
  // paint the same four elements the Name, Designation and Review Text panels
  // do, and Style.js writes each as `color: var(--bpbtb-title, <nameColor>)` --
  // the role is the value, the panel's own attribute only the fallback. So
  // wherever both were offered the panel's picker was dead from the moment the
  // role had a value, with nothing on screen to say why. Measured on one block
  // with both set: the role won all four, and 17 blocks offered at least one
  // such pair.
  //
  // Resolved the way the card was -- the panel keeps the control, the role is
  // dropped from the Colors panel, and the control writes both. Writing both is
  // what keeps the variable reaching the elements no per-part rule names, and
  // what keeps a post saved with only the old attribute painting.
  //
  // Each pair is taken over only where the panel is actually on screen AND the
  // layout offers the role; otherwise the Colors panel stays its only home, the
  // same way it does for a block with its own editor and no Card panel.
  const textRoleOwners = [
    {
      role: "titleColor",
      attr: "nameColor",
      shown: controls.nameStyle && rendersPart("name"),
    },
    {
      role: "mutedColor",
      attr: "degColor",
      shown: controls.degStyle && rendersPart("deg"),
    },
    { role: "bodyColor", attr: "textColor", shown: hasTextStyle },
    { role: "ratingColor", attr: "starIconColor", shown: hasRatingColor },
  ].filter((pair) => pair.shown && paletteRoles.includes(pair.role));

  const textRoles = textRoleOwners.map((pair) => pair.role);
  const ownsRole = (role) => textRoles.includes(role);

  // Reads the role while it has a value, so the control shows what is actually
  // on screen; falls back to the panel's own attribute for posts saved before
  // the role existed, and for layouts where the role was never offered.
  const textColorValue = (role, own) =>
    ownsRole(role) && isSet(attributes[role]) ? attributes[role] : own;

  const setTextColor = (role, attr) => (val) =>
    setAttributes(
      ownsRole(role) ? { [attr]: val, [role]: val } : { [attr]: val },
    );

  // Which of the Layout panel's three grid controls the current arrangement can
  // actually act on. The arrangement decides this, not the block: the same card
  // list becomes a grid, a single column, a scrolling row or a Swiper track, and
  // each of those reads a different thing.
  //
  // Every entry below was measured on the block at two column counts and two gap
  // values, not read off the source:
  //
  //   Columns    grid 595px -> 220px, masonry 2 tracks -> 5. Both keep it.
  //              list stayed 1220px (one flex column), marquee stayed 320px
  //              (`display: block`, so the `columns-N` class computes a
  //              `grid-template-columns` nothing reads), and 3D and coverflow
  //              take their slide count from Visible Side Cards / Card Width --
  //              Slider.js sets `isCoverflow` for both, which routes around
  //              `columns` entirely.
  //
  //   Column Gap marquee works through the inline `margin-right` Marquee.js puts
  //              on each item: item pitch 350px -> 440px at 120px. The plain
  //              slider passes it to Swiper's `spaceBetween`. list cannot use it
  //              -- `column-gap` on a single-column flex has no second column to
  //              separate, measured unchanged at 250px -- and Slider.js forces
  //              `spaceBetween: 0` for 3D and coverflow, so the rotation has no
  //              gap to work around.
  //
  //   Row Gap    list works (card pitch 178px -> 338px at 200px). The marquee has
  //              exactly one row, and a Swiper track one line of slides.
  const COLUMNS_INERT = ["list", "marquee", "slider-3d", "coverflow"];
  const COLUMN_GAP_INERT = ["list", "slider-3d", "coverflow"];
  const ROW_GAP_INERT = ["marquee", "slider", "slider-3d", "coverflow"];

  const showColumns = controls.columns && !COLUMNS_INERT.includes(arrangement);
  const showColumnGap =
    controls.gaps && !COLUMN_GAP_INERT.includes(arrangement);
  const showRowGap = controls.gaps && !ROW_GAP_INERT.includes(arrangement);

  // The Layout panel is empty unless at least one of its four controls applies.
  // The three grid controls are counted as what the arrangement can actually
  // use, so a layout left with none of them and no Arrangement or Theme select
  // gets no empty panel.
  const hasLayoutPanel =
    canArrange || controls.theme || showColumns || showColumnGap || showRowGap;

  const addItem = () => {
    setAttributes({
      items: [
        ...items,
        {
          img: {
            url: DEFAULT_AVATAR,
          },
          name: "John Doe",
          deg: "Developer",
          reviewText:
            "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
          rating: 4,
          ...newItemFlag(attributes),
        },
      ],
    });
    setActiveIndex(items.length);
  };

  const duplicateItem = (e) => {
    e.preventDefault();
    setAttributes({
      items: [
        ...items.slice(0, activeIndex),
        { ...items[activeIndex] },
        ...items.slice(activeIndex),
      ],
    });
    setActiveIndex(activeIndex + 1);
  };

  const removeItem = (e) => {
    e.preventDefault();
    setAttributes({
      items: [...items.slice(0, activeIndex), ...items.slice(activeIndex + 1)],
    });
    setActiveIndex(0 === activeIndex ? 0 : activeIndex - 1);
  };

  // update object
  const updateObject = (attr, key, val) => {
    const newAttr = { ...attributes[attr] };
    newAttr[key] = val;
    setAttributes({ [attr]: newAttr });
  };

  // Avatar size, per device.
  //
  // `image.width` / `image.height` used to be single numbers, and every block
  // saved so far still holds them that way. Reading accepts either shape and
  // writing upgrades to `{ desktop, tablet, mobile }`, carrying the old number
  // over as the desktop value so nothing shifts on an existing block.
  //
  // Tablet and mobile show the size they inherit when empty, so the field is
  // never blank while the avatar plainly has a size on screen -- but the
  // inherited value is only shown, not stored, and editing tablet leaves mobile
  // following it.
  const imageSize = (key, forDevice) => {
    const value = image?.[key];
    const perDevice =
      value && "object" === typeof value ? value : { desktop: value };

    if ("mobile" === forDevice) {
      return perDevice.mobile ?? perDevice.tablet ?? perDevice.desktop;
    }
    if ("tablet" === forDevice) {
      return perDevice.tablet ?? perDevice.desktop;
    }
    return perDevice.desktop;
  };

  const setImageSize = (key, val) => {
    const value = image?.[key];
    const perDevice =
      value && "object" === typeof value ? { ...value } : { desktop: value };

    perDevice[device] = val;
    updateObject("image", key, perDevice);
  };
  const currentItem = items[activeIndex] || items[0] || {};
  const {
    img = {},
    name = "",
    reviewText = "",
    deg = "",
    rating = 5,
  } = currentItem;

  return (
    <>
      <InspectorControls>
        <TabPanel
          className="bPlTabPanel bpbtbInspector"
          activeClass="activeTab"
          tabs={generalStyleTabs}
          onSelect={tabController}>
          {(tab) => (
            <>
              {"general" === tab.name && (
                <>
                  <BlockSwitcher
                    clientId={clientId}
                    currentBlockName={currentBlockName}
                    attributes={attributes}
                    setAttributes={setAttributes}
                  />

                  {(!isSingleItemBlock || isSingleTestimonial) && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Content Source", "b-testimonials-block")}>
                      <SelectControl
                        label={__("Source", "b-testimonials-block")}
                        value={dataSource}
                        options={[
                          {
                            label: __("Manual", "b-testimonials-block"),
                            value: "manual",
                          },
                          {
                            label: __(
                              "Testimonials (CPT)",
                              "b-testimonials-block",
                            ),
                            value: "cpt",
                          },
                        ]}
                        onChange={(val) =>
                          setAttributes({
                            dataSource: val,
                          })
                        }
                      />

                      {"cpt" === dataSource && (
                        <>
                          <SelectControl
                            label={__("Category", "b-testimonials-block")}
                            value={pinnedCategory}
                            options={categoryOptions}
                            onChange={(val) =>
                              setAttributes({
                                query: {
                                  ...query,
                                  category: val,
                                },
                              })
                            }
                            help={
                              Array.isArray(testimonialCategories) &&
                              !testimonialCategories.length
                                ? __(
                                    "You have no categories yet. Add some under Testimonials > Categories.",
                                    "b-testimonials-block",
                                  )
                                : __(
                                    "Pick a category to show only its testimonials. The rest are not even loaded on the page.",
                                    "b-testimonials-block",
                                  )
                            }
                          />

                          <RangeControl
                            label={__("Number", "b-testimonials-block")}
                            value={query?.number || 6}
                            onChange={(val) =>
                              setAttributes({
                                query: {
                                  ...query,
                                  number: val,
                                },
                              })
                            }
                            min={1}
                            max={100}
                            step={1}
                            help={__(
                              "This is a maximum. If you have fewer testimonials than this, you just see all of them.",
                              "b-testimonials-block",
                            )}
                          />

                          <SelectControl
                            label={__("Order By", "b-testimonials-block")}
                            value={query?.orderBy || "date"}
                            options={[
                              {
                                label: __("Date", "b-testimonials-block"),
                                value: "date",
                              },
                              {
                                label: __("Title", "b-testimonials-block"),
                                value: "title",
                              },
                              {
                                label: __("Menu Order", "b-testimonials-block"),
                                value: "menu_order",
                              },
                            ]}
                            onChange={(val) =>
                              setAttributes({
                                query: {
                                  ...query,
                                  orderBy: val,
                                },
                              })
                            }
                          />

                          <SelectControl
                            label={__("Order", "b-testimonials-block")}
                            value={query?.order || "desc"}
                            options={[
                              {
                                label: __("Descending", "b-testimonials-block"),
                                value: "desc",
                              },
                              {
                                label: __("Ascending", "b-testimonials-block"),
                                value: "asc",
                              },
                            ]}
                            onChange={(val) =>
                              setAttributes({
                                query: {
                                  ...query,
                                  order: val,
                                },
                              })
                            }
                          />

                          {cptStatus && (
                            <p
                              className={
                                "bpbtbCptStatus" +
                                (cptStatus.updating ? " is-updating" : "")
                              }
                              role="status"
                              aria-live="polite">
                              {cptStatus.updating ? (
                                <>
                                  <Spinner />
                                  {__(
                                    "Updating the preview",
                                    "b-testimonials-block",
                                  )}
                                </>
                              ) : !cptStatus.count ? (
                                __(
                                  "No testimonials match these settings.",
                                  "b-testimonials-block",
                                )
                              ) : cptStatus.count < (query?.number || 6) ? (
                                sprintf(
                                  /* translators: 1: testimonials found, 2: the Number setting */
                                  _n(
                                    "Found %1$d testimonial, which is all there is. Number allows up to %2$d.",
                                    "Found %1$d testimonials, which is all there is. Number allows up to %2$d.",
                                    cptStatus.count,
                                    "b-testimonials-block",
                                  ),
                                  cptStatus.count,
                                  query?.number || 6,
                                )
                              ) : (
                                sprintf(
                                  /* translators: %d: testimonials shown */
                                  _n(
                                    "Showing %d testimonial.",
                                    "Showing %d testimonials.",
                                    cptStatus.count,
                                    "b-testimonials-block",
                                  ),
                                  cptStatus.count,
                                )
                              )}
                            </p>
                          )}

                          <p className="bpbtbHint">
                            {__(
                              "Manage testimonials under the Testimonials menu.",
                              "b-testimonials-block",
                            )}
                          </p>
                        </>
                      )}
                    </PanelBody>
                  )}

                  {/*
                    Only the layouts that show a list of testimonials declare
                    these attributes, so their presence is the test -- a badge or
                    a stat counter has nothing to filter, and gating on the
                    block name would need updating every time the list changes.
                  */}
                  {"undefined" !== typeof attributes.showFilter && (
                    <PanelBody
                      className="bPlPanelBody"
                      initialOpen={false}
                      title={__("Filter & Search", "b-testimonials-block")}>
                      <ToggleControl
                        label={__("Category filter", "b-testimonials-block")}
                        checked={!!showFilter}
                        onChange={(val) => setAttributes({ showFilter: val })}
                        help={__(
                          "Show a row of category buttons above the testimonials. Visitors filter without reloading the page.",
                          "b-testimonials-block",
                        )}
                      />

                      {showFilter && (
                        <TextControl
                          label={__(
                            '"All" button text',
                            "b-testimonials-block",
                          )}
                          value={filterAllLabel}
                          placeholder={__("All", "b-testimonials-block")}
                          onChange={(val) =>
                            setAttributes({ filterAllLabel: val })
                          }
                        />
                      )}

                      <ToggleControl
                        label={__("Search box", "b-testimonials-block")}
                        checked={!!showSearch}
                        onChange={(val) => setAttributes({ showSearch: val })}
                        help={__(
                          "Search the name, role, company and review text of the testimonials on this block.",
                          "b-testimonials-block",
                        )}
                      />

                      {showSearch && (
                        <TextControl
                          label={__(
                            "Search placeholder",
                            "b-testimonials-block",
                          )}
                          value={searchPlaceholder}
                          placeholder={__(
                            "Search reviews...",
                            "b-testimonials-block",
                          )}
                          onChange={(val) =>
                            setAttributes({ searchPlaceholder: val })
                          }
                        />
                      )}

                      {showFilter && "cpt" !== dataSource && (
                        <p className="bpbtbHint">
                          {__(
                            "Buttons come from the Category field on each card, under Add or Remove Testimonial Cards.",
                            "b-testimonials-block",
                          )}
                        </p>
                      )}
                    </PanelBody>
                  )}

                  {"undefined" !== typeof attributes.showMore &&
                    supportsShowMore(attributes) && (
                      <ShowMorePanel
                        showMore={attributes.showMore}
                        dataSource={dataSource}
                        setAttributes={setAttributes}
                      />
                    )}

                  {/* Context-aware Widget / Badge / Custom Block Settings */}
                  {(() => {
                    // Skip top panel for case-study-card (handled inside item cards)
                    if (layout === "case-study-card") return null;

                    // Define context-specific labels per layout type
                    const fieldLabels = {
                      "google-review-badge": {
                        panel: __("Google Review Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        score: __("Rating Score", "b-testimonials-block"),
                        count: __("Review Count", "b-testimonials-block"),
                        titleHelp: __("Title for Google badge", "b-testimonials-block"),
                        scoreHelp: __("Rating score e.g. 4.9", "b-testimonials-block"),
                        countHelp: __("Total review count e.g. (128+ Reviews)", "b-testimonials-block"),
                      },
                      "capterra-review-badge": {
                        panel: __("Capterra Rating Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        score: __("Rating Score", "b-testimonials-block"),
                        count: __("Review Count / Text", "b-testimonials-block"),
                        titleHelp: __("Title for Capterra badge", "b-testimonials-block"),
                        scoreHelp: __("Rating score e.g. 4.8", "b-testimonials-block"),
                        countHelp: __("Subtext for Capterra badge", "b-testimonials-block"),
                      },
                      "facebook-review-badge": {
                        panel: __("Facebook Review Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        score: __("Rating Score", "b-testimonials-block"),
                        count: __("Recommendation Text", "b-testimonials-block"),
                        titleHelp: __("Title for Facebook badge", "b-testimonials-block"),
                        scoreHelp: __("Rating score e.g. 5.0", "b-testimonials-block"),
                        countHelp: __("Text e.g. Recommended by 250+ Customers", "b-testimonials-block"),
                      },
                      "trustpilot-review-badge": {
                        panel: __("Trustpilot Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        score: __("TrustScore", "b-testimonials-block"),
                        count: __("Review Count", "b-testimonials-block"),
                        titleHelp: __("Title for Trustpilot badge", "b-testimonials-block"),
                        scoreHelp: __("TrustScore e.g. 4.9 / 5", "b-testimonials-block"),
                        countHelp: __("Subtext e.g. TrustScore | 500+ Reviews", "b-testimonials-block"),
                      },
                      "g2-review-badge": {
                        panel: __("G2 Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        score: __("Rating Score", "b-testimonials-block"),
                        count: __("Category / Text", "b-testimonials-block"),
                        titleHelp: __("Title for G2 badge", "b-testimonials-block"),
                        scoreHelp: __("Rating score e.g. 4.8 / 5", "b-testimonials-block"),
                        countHelp: __("Subtext e.g. Leader Category 2026", "b-testimonials-block"),
                      },
                      "verified-buyer-badge": {
                        panel: __("Verified Buyer Badge Settings", "b-testimonials-block"),
                        title: __("Badge Title", "b-testimonials-block"),
                        desc: __("Description", "b-testimonials-block"),
                        titleHelp: __("Title for Verified badge", "b-testimonials-block"),
                        descHelp:
                          __("Subtext e.g. All customer testimonials are authenticated & verified.", "b-testimonials-block"),
                      },
                      "review-badge-widget": {
                        panel: __("Review Badge Widget Settings", "b-testimonials-block"),
                        title: __("Widget Title", "b-testimonials-block"),
                        score: __("Rating Score", "b-testimonials-block"),
                        count: __("Review Count", "b-testimonials-block"),
                        titleHelp: __("Title for review widget", "b-testimonials-block"),
                        scoreHelp: __("Rating score e.g. 4.9", "b-testimonials-block"),
                        countHelp: __("Subtext e.g. Based on 320+ reviews", "b-testimonials-block"),
                      },
                      "rating-summary": {
                        panel: __("Rating Summary Settings", "b-testimonials-block"),
                        score: __("Overall Rating Score", "b-testimonials-block"),
                        count: __("Review Count Text", "b-testimonials-block"),
                        scoreHelp: __("Average score e.g. 4.8", "b-testimonials-block"),
                        countHelp: __("Subtext e.g. Based on 256 reviews", "b-testimonials-block"),
                      },
                      "before-after": {
                        panel: __("Before & After Settings", "b-testimonials-block"),
                        title: __("Section Title", "b-testimonials-block"),
                        desc: "",
                        score: "",
                        count: "",
                        titleHelp: __("Main heading above the comparison", "b-testimonials-block"),
                      },
                      "testimonial-form": {
                        panel: __("Form Settings", "b-testimonials-block"),
                        title: __("Form Title", "b-testimonials-block"),
                        desc: "",
                        score: "",
                        count: __("Submit Button Text", "b-testimonials-block"),
                        titleHelp: __("Heading above the form", "b-testimonials-block"),
                        countHelp: __("Text shown on the submit button", "b-testimonials-block"),
                      },
                      "user-feedback-poll": {
                        panel: __("Poll Settings", "b-testimonials-block"),
                        title: __("Poll Question", "b-testimonials-block"),
                        desc: __("Poll Subtitle", "b-testimonials-block"),
                        score: "",
                        count: "",
                        titleHelp: __("The main question displayed to visitors", "b-testimonials-block"),
                        descHelp: __("Short description below the question", "b-testimonials-block"),
                      },
                      "social-proof-toast": {
                        panel: __("Toast Settings", "b-testimonials-block"),
                        title: __("Toast Message", "b-testimonials-block"),
                        desc: __("Time Label", "b-testimonials-block"),
                        score: "",
                        count: "",
                        titleHelp: __("Shown when a review has no text of its own.", "b-testimonials-block"),
                        descHelp:
                          __('Timestamp text (e.g. "Just now", "2 min ago")', "b-testimonials-block"),
                      },
                      "testimonial-stats": {
                        panel: __("Stats Settings", "b-testimonials-block"),
                        title: __("Stat 1 Label", "b-testimonials-block"),
                        desc: __("Stat 2 Label", "b-testimonials-block"),
                        score: __("Stat 1 Number", "b-testimonials-block"),
                        count: __("Stat 2 Number", "b-testimonials-block"),
                        titleHelp: __("Label for first stat card", "b-testimonials-block"),
                        descHelp: __("Label for second stat card", "b-testimonials-block"),
                        scoreHelp: __("Number for first stat card (e.g. 10K+)", "b-testimonials-block"),
                        countHelp: __("Number for second stat card (e.g. 98%)", "b-testimonials-block"),
                      },
                      "star-rating-bars": {
                        panel: __("Rating Bars Settings", "b-testimonials-block"),
                        title: __("Section Title", "b-testimonials-block"),
                        desc: "",
                        score: "",
                        count: "",
                        titleHelp: __("Heading above the rating breakdown", "b-testimonials-block"),
                      },
                      "comparison-testimonial-table": {
                        panel: __("Table Settings", "b-testimonials-block"),
                        title: __("Table Title", "b-testimonials-block"),
                        desc: "",
                        score: "",
                        count: "",
                        titleHelp: __("Heading above the comparison table", "b-testimonials-block"),
                      },
                      "faq-testimonial-accordion": {
                        panel: __("FAQ Settings", "b-testimonials-block"),
                        title: __("FAQ Title", "b-testimonials-block"),
                        desc: "",
                        score: "",
                        count: "",
                        titleHelp: __("Heading above the FAQ accordion", "b-testimonials-block"),
                      },
                      "trust-badges": {
                        panel: __("Trust Badges Settings", "b-testimonials-block"),
                        title: __("Badge 1 Text", "b-testimonials-block"),
                        desc: __("Badge 2 Text", "b-testimonials-block"),
                        score: __("Badge 3 Text", "b-testimonials-block"),
                        count: __("Badge 4 Text", "b-testimonials-block"),
                        titleHelp: __("Text for first trust badge", "b-testimonials-block"),
                        descHelp: __("Text for second trust badge", "b-testimonials-block"),
                        scoreHelp: __("Text for third trust badge", "b-testimonials-block"),
                        countHelp: __("Text for fourth trust badge", "b-testimonials-block"),
                      },
                      "testimonials-avatar-list": {
                        panel: __("Avatar Reviews List Settings", "b-testimonials-block"),
                      },
                    };

                    const labels = fieldLabels[layout];
                    if (!labels) return null;

                    // Every control below carries an `mt*` class on purpose.
                    //
                    // bpl-tools sets `.components-base-control { margin-bottom:
                    // 0 !important }`, so a WordPress control contributes no
                    // spacing of its own here and each call site has to supply
                    // its own top margin. The layout-specific rows under each
                    // panel asked for `bPlMT5`, half the `bPlMT10` the rest of this
                    // file uses -- and a control with no `help` line has nothing
                    // else to space it, so a field and the next field's label
                    // ended up 5px apart while the ones with help looked fine.
                    // The poll's Low and High Scale Label pair was the clearest
                    // case. `bPlMT10` throughout, so the rhythm does not depend on
                    // whether a given field happens to carry help text.

                    return (
                      <PanelBody
                        className="bPlPanelBody"
                        title={labels.panel}
                        initialOpen={true}>
                        {/*
                          Above the manual fields, not below them, because it
                          decides whether they are used at all -- a Rating Score
                          box that the block is currently ignoring is worth
                          knowing about before it is filled in. Only for the six
                          badges that have a platform to read; every other layout
                          sharing this panel (`badgePlatform` is '') gets the
                          fields on their own, as before.
                        */}
                        {!!badgePlatform || GENERIC_BADGE_LAYOUT === layout ? (
                          <RatingSourcePanel
                            attributes={attributes}
                            setAttributes={setAttributes}
                            layout={layout}
                            platform={badgePlatform}
                            liveReview={liveReview}
                          />
                        ) : null}

                        {labels.title && (
                          <TextControl
                            label={labels.title}
                            value={attributes.badgeTitle ?? ""}
                            onChange={(val) =>
                              setAttributes({
                                badgeTitle: val,
                              })
                            }
                            help={
                              isQuoteDisplay
                                ? __(
                                    'In Review quotes mode this only appears in the "See more reviews on..." link below the quotes.',
                                    "b-testimonials-block",
                                  )
                                : labels.titleHelp
                                ? labels.titleHelp
                                : ""
                            }
                          />
                        )}
                        {labels.desc && (
                          <TextControl
                            label={labels.desc}
                            value={attributes.badgeDesc ?? ""}
                            onChange={(val) =>
                              setAttributes({
                                badgeDesc: val,
                              })
                            }
                            help={
                              labels.descHelp
                                ? labels.descHelp
                                : ""
                            }
                          />
                        )}
                        {/* Neither renders in Review quotes mode -- quote
                            cards show no score and no count, live or manual. */}
                        {labels.score && !isQuoteDisplay && (
                          <TextControl
                            label={labels.score}
                            value={attributes.badgeScore ?? ""}
                            onChange={(val) =>
                              setAttributes({
                                badgeScore: val,
                              })
                            }
                            help={
                              labels.scoreHelp
                                ? labels.scoreHelp
                                : ""
                            }
                          />
                        )}
                        {labels.count && !isQuoteDisplay && (
                          <TextControl
                            label={labels.count}
                            value={attributes.badgeCount ?? ""}
                            onChange={(val) =>
                              setAttributes({
                                badgeCount: val,
                              })
                            }
                            help={
                              labels.countHelp
                                ? labels.countHelp
                                : ""
                            }
                          />
                        )}
                        {layout === "user-feedback-poll" && (
                          <>
                            <hr
                              style={{
                                margin: "15px 0",
                                borderColor: "#e2e8f0",
                              }}
                            />
                            <Label>
                              {__(
                                "Scale & Rating Marks Options:",
                                "b-testimonials-block",
                              )}
                            </Label>
                            <TextControl
                              className="bPlMT10"
                              label={__("Minimum Mark", "b-testimonials-block")}
                              type="number"
                              value={attributes.minScore ?? 0}
                              onChange={(val) =>
                                setAttributes({
                                  minScore: parseInt(val, 10) || 0,
                                })
                              }
                              help={__(
                                "Starting mark option (default: 0)",
                                "b-testimonials-block",
                              )}
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__("Maximum Mark", "b-testimonials-block")}
                              type="number"
                              value={attributes.maxScore ?? 10}
                              onChange={(val) =>
                                setAttributes({
                                  maxScore: parseInt(val, 10) || 10,
                                })
                              }
                              help={__(
                                "Ending mark option, 10 at most (default: 10)",
                                "b-testimonials-block",
                              )}
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__(
                                "Low Scale Label",
                                "b-testimonials-block",
                              )}
                              value={attributes.lowLabel ?? "Not likely"}
                              onChange={(val) =>
                                setAttributes({
                                  lowLabel: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__(
                                "High Scale Label",
                                "b-testimonials-block",
                              )}
                              value={attributes.highLabel ?? "Very likely"}
                              onChange={(val) =>
                                setAttributes({
                                  highLabel: val,
                                })
                              }
                            />
                          </>
                        )}
                        {layout === "star-rating-bars" && (
                          <>
                            <hr
                              style={{
                                margin: "15px 0",
                                borderColor: "#e2e8f0",
                              }}
                            />
                            <Label>
                              {__(
                                "Manual Star Counts (Optional Overrides):",
                                "b-testimonials-block",
                              )}
                            </Label>
                            <TextControl
                              className="bPlMT10"
                              label={__("5-Star Count", "b-testimonials-block")}
                              type="number"
                              value={attributes.star5Count ?? ""}
                              onChange={(val) =>
                                setAttributes({
                                  star5Count: val,
                                })
                              }
                              help={__(
                                "Overrides automatic count from items",
                                "b-testimonials-block",
                              )}
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__("4-Star Count", "b-testimonials-block")}
                              type="number"
                              value={attributes.star4Count ?? ""}
                              onChange={(val) =>
                                setAttributes({
                                  star4Count: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__("3-Star Count", "b-testimonials-block")}
                              type="number"
                              value={attributes.star3Count ?? ""}
                              onChange={(val) =>
                                setAttributes({
                                  star3Count: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__("2-Star Count", "b-testimonials-block")}
                              type="number"
                              value={attributes.star2Count ?? ""}
                              onChange={(val) =>
                                setAttributes({
                                  star2Count: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__("1-Star Count", "b-testimonials-block")}
                              type="number"
                              value={attributes.star1Count ?? ""}
                              onChange={(val) =>
                                setAttributes({
                                  star1Count: val,
                                })
                              }
                            />
                          </>
                        )}
                        {layout === "comparison-testimonial-table" && (
                          <>
                            <hr
                              style={{
                                margin: "15px 0",
                                borderColor: "#e2e8f0",
                              }}
                            />
                            <Label>
                              {__(
                                "Table Column Headers:",
                                "b-testimonials-block",
                              )}
                            </Label>
                            <TextControl
                              className="bPlMT10"
                              label={__(
                                "Column 1 Header",
                                "b-testimonials-block",
                              )}
                              value={attributes.col1Header ?? "Customer"}
                              onChange={(val) =>
                                setAttributes({
                                  col1Header: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__(
                                "Column 2 Header",
                                "b-testimonials-block",
                              )}
                              value={attributes.col2Header ?? "Rating"}
                              onChange={(val) =>
                                setAttributes({
                                  col2Header: val,
                                })
                              }
                            />
                            <TextControl
                              className="bPlMT10"
                              label={__(
                                "Column 3 Header",
                                "b-testimonials-block",
                              )}
                              value={attributes.col3Header ?? "Review"}
                              onChange={(val) =>
                                setAttributes({
                                  col3Header: val,
                                })
                              }
                            />

                            <hr
                              style={{
                                margin: "15px 0",
                                borderColor: "#e2e8f0",
                              }}
                            />
                            <Label>
                              {__(
                                "Table Items / Rows:",
                                "b-testimonials-block",
                              )}
                            </Label>
                            {items.map((rowItem, rowIdx) => (
                              <div
                                key={rowIdx}
                                className="bPlMT10 bpbtb-section-card"
                                style={{
                                  border: "1px solid #e2e8f0",
                                  borderRadius: "8px",
                                  padding: "12px",
                                  background: "#f8fafc",
                                }}>
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                  }}>
                                  <strong
                                    style={{
                                      fontSize: "12px",
                                      color: "#334155",
                                    }}>
                                    {
                                      /* translators: %d: row number */
                                      sprintf(
                                        __("Row %d", "b-testimonials-block"),
                                        rowIdx + 1,
                                      )
                                    }
                                  </strong>
                                  <div
                                    style={{
                                      display: "flex",
                                      gap: "4px",
                                    }}>
                                    <Button
                                      isSmall
                                      variant="secondary"
                                      onClick={() => {
                                        const newItems = [
                                          ...items.slice(0, rowIdx + 1),
                                          {
                                            ...items[rowIdx],
                                          },
                                          ...items.slice(rowIdx + 1),
                                        ];
                                        setAttributes({
                                          items: newItems,
                                        });
                                      }}
                                      title={__(
                                        "Duplicate Row",
                                        "b-testimonials-block",
                                      )}>
                                      <Dashicon icon="admin-page" />
                                    </Button>
                                    {items.length > 1 && (
                                      <Button
                                        isDestructive
                                        isSmall
                                        variant="tertiary"
                                        onClick={() => {
                                          const newItems = items.filter(
                                            (_, i) => i !== rowIdx,
                                          );
                                          setAttributes({
                                            items: newItems,
                                          });
                                        }}
                                        title={__(
                                          "Remove Row",
                                          "b-testimonials-block",
                                        )}>
                                        <Dashicon icon="no" />
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                <TextControl
                                  className="bPlMT10"
                                  label={__(
                                    "Customer Name",
                                    "b-testimonials-block",
                                  )}
                                  value={rowItem.name ?? ""}
                                  onChange={(val) => {
                                    const newItems = produce(items, (draft) => {
                                      draft[rowIdx].name = val;
                                    });
                                    setAttributes({
                                      items: newItems,
                                    });
                                  }}
                                />

                                <NumberControl
                                  className="bPlMT10"
                                  label={__(
                                    "Rating (1 - 5)",
                                    "b-testimonials-block",
                                  )}
                                  labelPosition="left"
                                  value={rowItem.rating ?? 5}
                                  onChange={(val) => {
                                    const newItems = produce(items, (draft) => {
                                      draft[rowIdx].rating =
                                        parseFloat(val) || 5;
                                    });
                                    setAttributes({
                                      items: newItems,
                                    });
                                  }}
                                  min={1}
                                  max={5}
                                />

                                <TextareaControl
                                  className="bPlMT10"
                                  label={__(
                                    "Review / Content",
                                    "b-testimonials-block",
                                  )}
                                  value={rowItem.reviewText ?? ""}
                                  onChange={(val) => {
                                    const newItems = produce(items, (draft) => {
                                      draft[rowIdx].reviewText = val;
                                    });
                                    setAttributes({
                                      items: newItems,
                                    });
                                  }}
                                />
                              </div>
                            ))}

                            <Button
                              className="bPlMT15"
                              variant="secondary"
                              onClick={() => {
                                const newItems = [
                                  ...items,
                                  {
                                    name: __("Customer Name", "b-testimonials-block"),
                                    rating: 5,
                                    reviewText: __("Great product and excellent support!", "b-testimonials-block"),
                                    ...newItemFlag(attributes),
                                  },
                                ];
                                setAttributes({
                                  items: newItems,
                                });
                              }}
                              style={{
                                width: "100%",
                                justifyContent: "center",
                              }}>
                              <Dashicon icon="plus" />
                              {__("Add New Row", "b-testimonials-block")}
                            </Button>
                          </>
                        )}
                        {layout === "faq-testimonial-accordion" && (
                          <>
                            <hr
                              style={{
                                margin: "15px 0",
                                borderColor: "#e2e8f0",
                              }}
                            />
                            {/* Was one expanded box per question. A FAQ block is
                                the one most likely to run to a dozen entries, so
                                it gained the most from the selector. */}
                            <ItemCards
                              items={items}
                              onChange={(next) =>
                                setAttributes({
                                  items: next,
                                })
                              }
                              newItem={{
                                name: "",
                                reviewText: "",
                                deg: "",
                              }}
                              itemLabel={__("FAQ", "b-testimonials-block")}
                              label={__(
                                "FAQ Questions & Answers:",
                                "b-testimonials-block",
                              )}
                              addLabel={__(
                                "Add New Question",
                                "b-testimonials-block",
                              )}>
                              {(faqItem, faqIdx, update) => (
                                <>
                                  <TextControl
                                    label={__(
                                      "Question Text",
                                      "b-testimonials-block",
                                    )}
                                    value={faqItem.name ?? ""}
                                    onChange={(val) => update("name", val)}
                                  />
                                  <TextareaControl
                                    label={__(
                                      "Answer Content",
                                      "b-testimonials-block",
                                    )}
                                    value={faqItem.reviewText ?? ""}
                                    onChange={(val) =>
                                      update("reviewText", val)
                                    }
                                  />
                                  <TextControl
                                    label={__(
                                      "Author / Subtext (Optional)",
                                      "b-testimonials-block",
                                    )}
                                    value={faqItem.deg ?? ""}
                                    onChange={(val) => update("deg", val)}
                                  />
                                </>
                              )}
                            </ItemCards>
                          </>
                        )}
                        {/*
                          The avatar list had a second editor here -- "Avatar
                          Testimonial Items", every item expanded, with its own
                          Add and Remove. It edited the same `items` array, with
                          the same four fields, as the "Add or Remove Testimonial
                          Cards" panel above: that block is not in
                          singleItemBlocks, so it always got both. Two editors for
                          one array, and the one below drew a fifth Add button on a
                          panel that already had one.

                          Removed rather than kept in sync. Nothing is lost -- the
                          panel above edits image, name, designation and review
                          text through the card selector, which is the same UI in
                          less space.
                        */}
                        {/*
                          The stacked cards' own editor stood here and never once
                          rendered. It sits inside the panel that returns null
                          unless `fieldLabels[layout]` exists, and
                          testimonials-card-stack is the one entry in
                          singleItemBlocks with no fieldLabels entry -- so the
                          panel bailed before reaching it. Measured on the block:
                          the sidebar offered Select / Switch Block, Elements,
                          Excerpt & Expand, Layout, Autoplay and Advanced, and
                          nothing at all for adding, removing or editing a card.

                          Dropping the block from singleItemBlocks hands it the
                          shared card panel instead, which is the right editor for
                          it: the fields there are gated by rendersPart, so it
                          shows name, designation and review text and leaves out
                          the parts this layout does not draw. A stack of
                          testimonials was never a single-item block.
                        */}
                      </PanelBody>
                    );
                  })()}

                  {/* Hide Card Content Settings panel for single item review badges / widgets (except single testimonial block) */}
                  {(() => {
                    if ("manual" !== dataSource) return null;
                    if (isSingleItemBlock && !isSingleTestimonial) return null;

                    return (
                      <PanelBody
                        className="bPlPanelBody addRemoveItems editItem"
                        title={
                          isSingleTestimonial
                            ? __(
                                "Single Testimonial Settings",
                                "b-testimonials-block",
                              )
                            : isCaseStudy
                            ? __(
                                "Add or Remove Case Study Cards",
                                "b-testimonials-block",
                              )
                            : __(
                                "Add or Remove Testimonial Cards",
                                "b-testimonials-block",
                              )
                        }>
                        {!isSingleItemBlock && items?.length > 1 && (
                          <div className="bpbtb-card-selector-list bPlMB15">
                            {items.map((_, idx) => (
                              <Button
                                key={idx}
                                variant={
                                  activeIndex === idx ? "primary" : "secondary"
                                }
                                isSmall
                                onClick={() => setActiveIndex(idx)}>
                                {sprintf(
                                  /* translators: %d: Card number. */
                                  __("Card %d", "b-testimonials-block"),
                                  idx + 1,
                                )}
                              </Button>
                            ))}
                          </div>
                        )}
                        {null !== activeIndex && (
                          <>
                            {!isSingleItemBlock && (
                              <h3 className="bplItemTitle">
                                {sprintf(
                                  /* translators: %d: Card number. */
                                  __("Card %d:", "b-testimonials-block"),
                                  activeIndex + 1,
                                )}
                              </h3>
                            )}

                            <Label>
                              {__(
                                "Customer Image / Avatar:",
                                "b-testimonials-block",
                              )}
                            </Label>
                            <InlineDetailMediaUpload
                              value={img}
                              type={["image"]}
                              onChange={(val) => updateItem("img", val)}
                              placeholder={__(
                                "Enter Image URL",
                                "b-testimonials-block",
                              )}
                            />

                            {/* The Audio Testimonials card drew a play button
                                and a waveform with no audio behind either: no
                                field here, and no <audio> element in the
                                layout. `types` (not `type`) is the prop
                                InlineDetailMediaUpload reads -- the avatar
                                upload above only gets images because that is
                                also the default. */}
                            {isAudio && (
                              <>
                                <Label className="bPlMT10">
                                  {__("Audio File:", "b-testimonials-block")}
                                </Label>
                                <InlineDetailMediaUpload
                                  value={currentItem?.audio || {}}
                                  types={["audio"]}
                                  onChange={(val) => updateItem("audio", val)}
                                  placeholder={__(
                                    "Enter Audio URL (mp3, m4a, ogg, wav)",
                                    "b-testimonials-block",
                                  )}
                                />
                              </>
                            )}

                            <TextControl
                              label={__("Name", "b-testimonials-block")}
                              value={name}
                              onChange={(val) => updateItem("name", val)}
                            />

                            <TextControl
                              label={__(
                                "Company / Designation",
                                "b-testimonials-block",
                              )}
                              value={deg}
                              onChange={(val) => updateItem("deg", val)}
                              help={
                                "social-proof-toast" === layout
                                  ? __("Not shown in the toast. Search engines get it when the review schema is on.", "b-testimonials-block")
                                  : undefined
                              }
                            />

                            {"undefined" !== typeof attributes.showFilter && (
                              <TextControl
                                label={__("Category", "b-testimonials-block")}
                                value={categoryText(currentItem)}
                                placeholder={__(
                                  "Carcassonne 2026",
                                  "b-testimonials-block",
                                )}
                                onChange={(val) =>
                                  updateItem({
                                    categoryText: val,
                                    categories: parseCategoryText(val),
                                  })
                                }
                                help={__(
                                  "Used by the category filter buttons. Put a comma between names to add this card to more than one.",
                                  "b-testimonials-block",
                                )}
                              />
                            )}

                            {isCaseStudy ? (
                              <>
                                {(() => {
                                  const sections = currentItem.sections || [
                                    {
                                      title:
                                        currentItem.challengeTitle ??
                                        "Challenge",
                                      content:
                                        currentItem.challenge ??
                                        "The customer needed a reliable solution to improve their workflow.",
                                    },
                                    {
                                      title:
                                        currentItem.solutionTitle ?? "Solution",
                                      content:
                                        currentItem.solution ??
                                        reviewText ??
                                        "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
                                    },
                                    {
                                      title:
                                        currentItem.resultTitle ?? "Result",
                                      content:
                                        currentItem.result ??
                                        "95% improvement in efficiency and customer satisfaction.",
                                    },
                                  ];

                                  const updateSection = (
                                    secIdx,
                                    field,
                                    val,
                                  ) => {
                                    const newSections = sections.map(
                                      (sec, i) =>
                                        i === secIdx
                                          ? {
                                              ...sec,
                                              [field]: val,
                                            }
                                          : sec,
                                    );
                                    updateItem("sections", newSections);
                                  };

                                  const removeSection = (secIdx) => {
                                    const newSections = sections.filter(
                                      (_, i) => i !== secIdx,
                                    );
                                    updateItem("sections", newSections);
                                  };

                                  const addSection = () => {
                                    const newSections = [
                                      ...sections,
                                      {
                                        title: __("New Section", "b-testimonials-block"),
                                        content: "",
                                      },
                                    ];
                                    updateItem("sections", newSections);
                                  };

                                  return (
                                    <div className="bPlMT15 bpbtb-case-study-sections">
                                      <Label>
                                        {__(
                                          "Case Study Sections:",
                                          "b-testimonials-block",
                                        )}
                                      </Label>
                                      {sections.map((sec, secIdx) => (
                                        <div
                                          key={secIdx}
                                          className="bPlMT10 bpbtb-section-card"
                                          style={{
                                            border: "1px dashed #cbd5e1",
                                            borderRadius: "6px",
                                            padding: "10px",
                                            background: "#f8fafc",
                                          }}>
                                          <div
                                            style={{
                                              display: "flex",
                                              justifyContent: "space-between",
                                              alignItems: "center",
                                            }}>
                                            <strong
                                              style={{
                                                fontSize: "12px",
                                                color: "#475569",
                                              }}>
                                              {
                                                /* translators: %d: section number */
                                                sprintf(
                                                  __("Section %d", "b-testimonials-block"),
                                                  secIdx + 1,
                                                )
                                              }
                                            </strong>
                                            {sections.length > 1 && (
                                              <Button
                                                isDestructive
                                                isSmall
                                                variant="tertiary"
                                                onClick={() =>
                                                  removeSection(secIdx)
                                                }
                                                title={__(
                                                  "Remove Section",
                                                  "b-testimonials-block",
                                                )}>
                                                <Dashicon icon="no" />
                                              </Button>
                                            )}
                                          </div>
                                          <TextControl
                                            className="bPlMT10"
                                            label={__(
                                              "Section Title",
                                              "b-testimonials-block",
                                            )}
                                            value={sec.title ?? ""}
                                            onChange={(val) =>
                                              updateSection(
                                                secIdx,
                                                "title",
                                                val,
                                              )
                                            }
                                          />
                                          <TextareaControl
                                            className="bPlMT10"
                                            label={__(
                                              "Section Content",
                                              "b-testimonials-block",
                                            )}
                                            value={sec.content ?? ""}
                                            onChange={(val) =>
                                              updateSection(
                                                secIdx,
                                                "content",
                                                val,
                                              )
                                            }
                                          />
                                        </div>
                                      ))}
                                      <Button
                                        className="bPlMT10"
                                        variant="secondary"
                                        onClick={addSection}
                                        style={{
                                          width: "100%",
                                          justifyContent: "center",
                                        }}>
                                        <Dashicon icon="plus" />
                                        {__(
                                          "Add New Section",
                                          "b-testimonials-block",
                                        )}
                                      </Button>
                                    </div>
                                  );
                                })()}
                              </>
                            ) : (
                              <TextareaControl
                                label={__(
                                  "Review / Quote Text",
                                  "b-testimonials-block",
                                )}
                                value={reviewText}
                                onChange={(val) =>
                                  updateItem("reviewText", val)
                                }
                              />
                            )}

                            {(!isSingleItemBlock || isSingleTestimonial) &&
                              !isCaseStudy && (
                                <NumberControl
                                  label={__("Rating:", "b-testimonials-block")}
                                  labelPosition="left"
                                  value={rating}
                                  onChange={(val) =>
                                    updateItem("rating", parseFloat(val))
                                  }
                                  min={0}
                                  max={5}
                                  step={0.1}
                                  help={
                                    "social-proof-toast" === layout
                                      ? __("Not shown in the toast. Search engines get it when the review schema is on.", "b-testimonials-block")
                                      : undefined
                                  }
                                />
                              )}

                            {!isSingleItemBlock && (
                              <PanelRow className="itemAction bPlMB15">
                                {1 < items?.length && (
                                  <Button
                                    className="removeItem"
                                    label={__("Remove", "b-testimonials-block")}
                                    onClick={removeItem}>
                                    <Dashicon icon="no" />
                                    {__("Remove", "b-testimonials-block")}
                                  </Button>
                                )}
                                <Button
                                  className="duplicateItem"
                                  label={__(
                                    "Duplicate",
                                    "b-testimonials-block",
                                  )}
                                  onClick={duplicateItem}>
                                  {gearIcon}
                                  {__("Duplicate", "b-testimonials-block")}
                                </Button>
                              </PanelRow>
                            )}
                          </>
                        )}

                        {!isSingleItemBlock && (
                          <div className="addItem">
                            <Button
                              label={
                                isCaseStudy
                                  ? __(
                                      "Add New Case Study Card",
                                      "b-testimonials-block",
                                    )
                                  : __("Add New Card", "b-testimonials-block")
                              }
                              onClick={addItem}>
                              <Dashicon icon="plus" size={23} />
                              {isCaseStudy
                                ? __(
                                    "Add New Case Study Card",
                                    "b-testimonials-block",
                                  )
                                : __("Add New Card", "b-testimonials-block")}
                            </Button>
                          </div>
                        )}
                      </PanelBody>
                    );
                  })()}

                  {/* One toggle per part the layout actually renders through a
                        Themes/* card or through `itemsEls`. The bespoke layouts
                        print their parts unconditionally, so a toggle there
                        switched an attribute nothing reads -- the avatar list
                        and the badges kept every part on screen whatever the
                        panel said. */}
                  {controls.elements.length > 0 && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Elements", "b-testimonials-block")}
                      initialOpen={false}>
                      {controls.elements.includes("img") && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Image", "b-testimonials-block")}
                          labelPosition="left"
                          checked={elements?.img}
                          onChange={(val) =>
                            updateObject("elements", "img", val)
                          }
                        />
                      )}

                      {controls.elements.includes("name") && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Name", "b-testimonials-block")}
                          labelPosition="left"
                          checked={elements?.name}
                          onChange={(val) =>
                            updateObject("elements", "name", val)
                          }
                        />
                      )}

                      {controls.elements.includes("deg") && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Designation", "b-testimonials-block")}
                          labelPosition="left"
                          checked={elements?.deg}
                          onChange={(val) =>
                            updateObject("elements", "deg", val)
                          }
                        />
                      )}

                      {controls.elements.includes("reviewText") && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Review Text", "b-testimonials-block")}
                          labelPosition="left"
                          checked={elements?.reviewText}
                          onChange={(val) =>
                            updateObject("elements", "reviewText", val)
                          }
                        />
                      )}

                      {/* Theme 4 is the one card that draws no stars at all, so
                          the toggle has nothing to switch there -- measured on
                          the masonry block, which ships with that theme: turning
                          Rating off changed nothing in the rendered card. */}
                      {controls.elements.includes("icon") && themeHasRating && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Rating", "b-testimonials-block")}
                          labelPosition="left"
                          checked={elements?.icon}
                          onChange={(val) =>
                            updateObject("elements", "icon", val)
                          }
                        />
                      )}
                    </PanelBody>
                  )}

                  {/* One panel for the whole excerpt story. These three used to
                        sit in three places -- the toggle under Elements, its
                        button labels in a panel called "Button", and the length
                        itself over in the Style tab. */}
                  {hasExcerpt && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Excerpt & Expand", "b-testimonials-block")}
                      initialOpen={false}>
                      {/* The toggle comes first because the length depends on it.
                          Both the editor preview and the front end cut the review
                          only when the Expand button is on -- `isCollapsible` in
                          Backend/Edit.js and ViewReviewText require it -- so on
                          the 25 blocks that ship with the button off, Excerpt
                          length moved nothing at all. Measured, not inferred:
                          setting it to 12 characters left every one of them
                          rendering the full review. */}
                      <ToggleControl
                        label={__(
                          "Expand / Less button",
                          "b-testimonials-block",
                        )}
                        labelPosition="left"
                        checked={!!elements?.expandBtn}
                        onChange={(val) =>
                          updateObject("elements", "expandBtn", val)
                        }
                        help={__(
                          "Cuts the review to the length below and adds a button to reveal the rest.",
                          "b-testimonials-block",
                        )}
                      />

                      {elements?.expandBtn && (
                        <>
                          <RangeControl
                            className="bPlMT10"
                            label={__("Excerpt length", "b-testimonials-block")}
                            value={textLength}
                            onChange={(val) =>
                              setAttributes({
                                textLength: val,
                              })
                            }
                            min={10}
                            max={1000}
                            step={1}
                            help={__(
                              "Characters shown before the review is cut.",
                              "b-testimonials-block",
                            )}
                          />

                          <TextControl
                            className="bPlMT10"
                            label={__("Expand Text", "b-testimonials-block")}
                            value={elements?.expandText ?? "Expand"}
                            onChange={(val) =>
                              updateObject("elements", "expandText", val)
                            }
                          />

                          <TextControl
                            className="bPlMT10"
                            label={__("Collapse Text", "b-testimonials-block")}
                            value={elements?.collapseText ?? "Less"}
                            onChange={(val) =>
                              updateObject("elements", "collapseText", val)
                            }
                          />
                        </>
                      )}
                    </PanelBody>
                  )}

                  {/* Quote cards show a reviewer avatar/initial, never this
                      fallback badge icon, so the picker has nothing to affect
                      once a widget is in Review quotes mode. */}
                  {!isQuoteDisplay && (
                    <IconSettings
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {hasLayoutPanel && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Layout", "b-testimonials-block")}
                      initialOpen={false}>
                      {/* Writes `arrangement`, not `layout`. Setting `layout` here
                                used to swap the block's identity: on a quote box it
                                replaced the class its whole look depends on, and on a
                                timeline or hero it converted the block outright with no
                                way back, because those values are not even in the list.
                                Shown only for layouts that reach the arrangement switch
                                -- the rest return their own markup before it. */}
                      {canArrange && (
                        <PanelRow>
                          <Label className="bPlMT0 bPlMB0">
                            {__("Arrangement:", "b-testimonials-block")}
                          </Label>
                          <SelectControl
                            value={arrangement}
                            onChange={(val) =>
                              setAttributes({
                                arrangement: val,
                              })
                            }
                            options={arrangementOpt}
                          />
                        </PanelRow>
                      )}

                      {/* Only the layouts that hand their items to a Themes/*
                            component read this. The bespoke ones -- toast,
                            avatar list, case study, floating bubble, the badges
                            -- build their own markup and ignore it, and six of
                            them do not even register the attribute, so picking a
                            theme wrote a value WordPress then dropped. */}
                      {controls.theme && (
                        <PanelRow>
                          <Label className="bPlMT0 bPlMB0">
                            {__("Theme:", "b-testimonials-block")}
                          </Label>
                          <SelectControl
                            value={theme}
                            onChange={(val) =>
                              setAttributes({
                                theme: val,
                                ...checkTheme(val, border),
                              })
                            }
                            options={themeOpt}
                          />
                        </PanelRow>
                      )}

                      {showColumns && (
                        <>
                          <PanelRow>
                            <Label mt="0">
                              {__("Columns:", "b-testimonials-block")}
                            </Label>
                            <Device className="" />
                          </PanelRow>

                          {/* The hero layout spends its first testimonial on
                              the spotlight card, so Columns only reaches the
                              row beneath it. Layout.js clamps that row to the
                              number of cards in it rather than leaving empty
                              tracks, so asking for more columns than there are
                              follower cards changed nothing and read as a dead
                              control. The range stops at the last column that
                              can actually be filled, and the panel hides the
                              control entirely below three testimonials -- see
                              CONTROL_CONDITIONS in utils/layoutControls.js. */}
                          <RangeControl
                            value={columns[device]}
                            onChange={(val) => {
                              setAttributes({
                                columns: {
                                  ...columns,
                                  [device]: val,
                                },
                              });
                            }}
                            min={1}
                            max={
                              "testimonials-hero" === layout
                                ? Math.max(1, Math.min(6, items.length - 1))
                                : 6
                            }
                            step={1}
                            beforeIcon="grid-view"
                            help={
                              "testimonials-hero" === layout
                                ? __(
                                    "Lays out the cards below the spotlight, so it stops at one column per follower card.",
                                    "b-testimonials-block",
                                  )
                                : undefined
                            }
                          />
                        </>
                      )}

                      {/* The gap rule is scoped to `.bpbtb-layoutSection`, so these
                            two reach only the layouts that wrap their cards in
                            it. A timeline stacks its cards with a fixed margin
                            and a case study grid with a fixed gap; neither ever
                            moved. Which of the two the current arrangement can
                            use is worked out above. */}
                      {showColumnGap && (
                        <UnitControl
                          className="bPlMT20"
                          label={__("Column Gap:", "b-testimonials-block")}
                          labelPosition="left"
                          value={columnGap}
                          onChange={(val) =>
                            setAttributes({
                              columnGap: val,
                            })
                          }
                          units={[pxUnit(30), perUnit(3), emUnit(2)]}
                          isResetValueOnUnitChange={true}
                        />
                      )}

                      {showRowGap && (
                        <UnitControl
                          className="bPlMT20"
                          label={__("Row Gap:", "b-testimonials-block")}
                          labelPosition="left"
                          value={rowGap}
                          onChange={(val) =>
                            setAttributes({
                              rowGap: val,
                            })
                          }
                          units={[pxUnit(40), perUnit(3), emUnit(2.5)]}
                          isResetValueOnUnitChange={true}
                        />
                      )}
                    </PanelBody>
                  )}

                  {isSliderArrangement && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Slider", "b-testimonials-block")}
                      initialOpen={false}>
                      {/* Slider Height used to be commented out here, reading a
                            `height` variable that is no longer destructured. Card
                            Height in the Style tab covers it and works for grids
                            too, so it is gone rather than revived. */}
                      <ToggleControl
                        className="bPlMT10"
                        label={__("AutoPlay", "b-testimonials-block")}
                        labelPosition="left"
                        checked={autoPlay}
                        onChange={(val) =>
                          updateObject("slider", "autoPlay", val)
                        }
                      />

                      {/* The delay was hardcoded at 3000ms, so how fast slides
                            advanced was not adjustable at all. */}
                      {autoPlay && (
                        <RangeControl
                          className="bPlMT10"
                          label={__(
                            "Slide Every (seconds)",
                            "b-testimonials-block",
                          )}
                          value={autoPlayDelay}
                          onChange={(val) =>
                            updateObject("slider", "autoPlayDelay", val)
                          }
                          min={1}
                          max={15}
                          step={0.5}
                          allowReset
                          resetFallbackValue={3}
                        />
                      )}

                      {autoPlay && (
                        <ToggleControl
                          className="bPlMT10"
                          label={__(
                            "Pause while editing",
                            "b-testimonials-block",
                          )}
                          labelPosition="left"
                          checked={pauseInEditor}
                          onChange={(val) =>
                            setAttributes({
                              pauseInEditor: val,
                            })
                          }
                          help={__(
                            "Editor only. The slider keeps playing on your site.",
                            "b-testimonials-block",
                          )}
                        />
                      )}

                      <ToggleControl
                        className="bPlMT10"
                        label={__("MouseWheel", "b-testimonials-block")}
                        labelPosition="left"
                        checked={mouseWheel}
                        onChange={(val) =>
                          updateObject("slider", "mouseWheel", val)
                        }
                      />

                      {/* Looping was hardcoded on in Slider.js with no way to
                            turn it off. On by default, so an existing block is
                            unchanged. */}
                      <ToggleControl
                        className="bPlMT10"
                        label={__("Loop", "b-testimonials-block")}
                        labelPosition="left"
                        checked={loop}
                        help={__(
                          "Runs the slider in a continuous circle. Off shows each review once and rewinds to the first, and the arrows dim at each end.",
                          "b-testimonials-block",
                        )}
                        onChange={(val) => updateObject("slider", "loop", val)}
                      />

                      <ToggleControl
                        className="bPlMT10"
                        label={__("Navigation", "b-testimonials-block")}
                        labelPosition="left"
                        checked={navigation}
                        onChange={(val) =>
                          updateObject("slider", "navigation", val)
                        }
                      />

                      {/* Arrow styling. Hidden when navigation is off, since
                            there is no arrow to style. Every one of these is
                            reset-able back to Swiper's default rather than to a
                            value of ours, so "no opinion" stays expressible. */}
                      {navigation && (
                        <>
                          <RangeControl
                            className="bPlMT20"
                            label={__("Arrow Size", "b-testimonials-block")}
                            value={navSize}
                            onChange={(val) =>
                              updateObject("slider", "navSize", val)
                            }
                            min={16}
                            max={80}
                            step={1}
                            allowReset
                            resetFallbackValue={undefined}
                          />

                          {/* Inset only. The slider clips its own overflow --
                                that is what keeps the off-screen slides hidden --
                                so an arrow pushed past the edge is cut in half
                                rather than sitting outside. */}
                          <RangeControl
                            label={__(
                              "Distance From Edge",
                              "b-testimonials-block",
                            )}
                            value={navOffset}
                            onChange={(val) =>
                              updateObject("slider", "navOffset", val)
                            }
                            min={0}
                            max={60}
                            step={1}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "Moves the arrows inward from the slider edge.",
                              "b-testimonials-block",
                            )}
                          />

                          <ColorControl
                            className="bPlMT10"
                            label={__("Arrow Color:", "b-testimonials-block")}
                            value={navColor}
                            onChange={(val) =>
                              updateObject("slider", "navColor", val)
                            }
                          />

                          <ColorControl
                            className="bPlMT10"
                            label={__(
                              "Arrow Hover Color:",
                              "b-testimonials-block",
                            )}
                            value={navHoverColor}
                            onChange={(val) =>
                              updateObject("slider", "navHoverColor", val)
                            }
                          />

                          <ColorControl
                            className="bPlMT10"
                            label={__(
                              "Arrow Background:",
                              "b-testimonials-block",
                            )}
                            value={navBg}
                            onChange={(val) =>
                              updateObject("slider", "navBg", val)
                            }
                          />

                          <ColorControl
                            className="bPlMT10"
                            label={__(
                              "Arrow Hover Background:",
                              "b-testimonials-block",
                            )}
                            value={navHoverBg}
                            onChange={(val) =>
                              updateObject("slider", "navHoverBg", val)
                            }
                          />

                          <BorderControl
                            className="bPlMT20"
                            label={__("Arrow Border:", "b-testimonials-block")}
                            value={navBorder}
                            onChange={(val) =>
                              updateObject("slider", "navBorder", val)
                            }
                          />

                          {/* The arrow is a raised surface button by default --
                              it carries a drop shadow so it reads as a control
                              floating over the card edge it overlaps. That shadow
                              was the one part of it with no control, so an author
                              who wanted a flat arrow had no way to ask for one.
                              Left undefined until touched, like the rest of these,
                              so the stylesheet's own shadow stands. */}
                          <ShadowControl
                            className="bPlMT20"
                            label={__("Arrow Shadow:", "b-testimonials-block")}
                            value={navShadow}
                            onChange={(val) =>
                              updateObject("slider", "navShadow", val)
                            }
                            produce={produce}
                          />
                        </>
                      )}

                      {/* Coverflow and 3D Slider share one engine; these are the
                            numbers that separate them. Each resets to its own
                            arrangement's preset rather than to a fixed value, so
                            switching arrangement still moves between the two
                            looks. */}
                      {is3DArrangement && (
                        <>
                          {/* Each card sits further back and smaller than the
                                last, so past a few positions they collapse into an
                                unreadable heap at the edges. This sets how many
                                are kept; the rest fade out. */}
                          <RangeControl
                            label={__(
                              "Visible Side Cards",
                              "b-testimonials-block",
                            )}
                            value={"all" === visibleSides ? 3 : visibleSides}
                            onChange={(val) =>
                              updateObject("slider", "visibleSides", val)
                            }
                            min={0}
                            max={5}
                            step={1}
                            allowReset
                            resetFallbackValue={1}
                            help={
                              cardWidth
                                ? __(
                                    "Card Width is set, so how many fit follows from that.",
                                    "b-testimonials-block",
                                  )
                                : __(
                                    "Cards shown on each side of the active one. 0 shows the active card alone.",
                                    "b-testimonials-block",
                                  )
                            }
                          />

                          {/* Without this, card width is just 1 / (2n+1) of the
                                slider, so asking for more side cards necessarily
                                makes every card narrower. */}
                          <UnitControl
                            className="bPlMT20"
                            label={__("Card Width:", "b-testimonials-block")}
                            labelPosition="left"
                            value={cardWidth}
                            onChange={(val) =>
                              updateObject("slider", "cardWidth", val)
                            }
                            units={[pxUnit(320), perUnit(40), emUnit(20)]}
                            isResetValueOnUnitChange={true}
                            help={__(
                              "Leave empty to divide the slider by the number of cards.",
                              "b-testimonials-block",
                            )}
                          />

                          <RangeControl
                            className="bPlMT20"
                            label={__(
                              "3D Tilt (degrees)",
                              "b-testimonials-block",
                            )}
                            value={coverRotate}
                            onChange={(val) =>
                              updateObject("slider", "coverRotate", val)
                            }
                            min={0}
                            max={90}
                            step={1}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "0 removes the rotation, leaving depth alone.",
                              "b-testimonials-block",
                            )}
                          />

                          <RangeControl
                            label={__("3D Depth", "b-testimonials-block")}
                            value={coverDepth}
                            onChange={(val) =>
                              updateObject("slider", "coverDepth", val)
                            }
                            min={0}
                            max={500}
                            step={10}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "How far the side cards sit back.",
                              "b-testimonials-block",
                            )}
                          />

                          <RangeControl
                            label={__(
                              "Side Card Size (%)",
                              "b-testimonials-block",
                            )}
                            value={coverScale}
                            onChange={(val) =>
                              updateObject("slider", "coverScale", val)
                            }
                            min={50}
                            max={100}
                            step={1}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "Shrinks the cards either side of the active one.",
                              "b-testimonials-block",
                            )}
                          />

                          {/* Column Gap is hidden for these two arrangements --
                              a real gap holds the side cards away from the
                              centre one and flattens the effect -- so this is
                              the spacing control a coverflow actually has.
                              Swiper applies it along the track before the
                              rotation, which moves the cards apart without
                              breaking the overlap the effect is made of. It was
                              fixed at 0. */}
                          <RangeControl
                            className="bPlMT20"
                            label={__("Card Spread", "b-testimonials-block")}
                            value={coverStretch}
                            onChange={(val) =>
                              updateObject("slider", "coverStretch", val)
                            }
                            min={-120}
                            max={200}
                            step={5}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "Pushes the side cards outward. Negative values stack them tighter.",
                              "b-testimonials-block",
                            )}
                          />

                          {/* The stylesheet dims the flat slider's neighbours
                              to 75% but deliberately leaves these two alone,
                              because washing out a rotated card is most of what
                              made the side cards read as grey slivers. That
                              left no way to dim them at all, which is the wrong
                              answer on a pale card over a pale page. */}
                          <RangeControl
                            label={__(
                              "Side Card Opacity (%)",
                              "b-testimonials-block",
                            )}
                            value={sideOpacity}
                            onChange={(val) =>
                              updateObject("slider", "sideOpacity", val)
                            }
                            min={10}
                            max={100}
                            step={5}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "Fades the cards either side of the active one. 100% leaves them solid.",
                              "b-testimonials-block",
                            )}
                          />

                          {/* Swiper's own coverflow shading, which used to be
                              hardcoded off: it fills the whole slide box, and
                              on Theme 1 and Theme 4 the slide is taller than
                              the card so the shadow showed above it as a grey
                              rectangle. The stylesheet insets the overlay by
                              that headroom now, so the option can be offered.
                              Still off by default -- the cards carry their own
                              shadow from the Card panel. */}
                          <ToggleControl
                            className="bPlMT20"
                            label={__("Slide shadows", "b-testimonials-block")}
                            checked={!!slideShadows}
                            onChange={(val) =>
                              updateObject("slider", "slideShadows", val)
                            }
                            help={__(
                              "Shades the side cards as they rotate away, on top of the card's own shadow.",
                              "b-testimonials-block",
                            )}
                          />
                        </>
                      )}
                    </PanelBody>
                  )}

                  {/* The marquee had no settings whatsoever: speed, direction and
                        pause-on-hover were all fixed in the stylesheet. */}
                  {"marquee" === arrangement && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Marquee", "b-testimonials-block")}
                      initialOpen={false}>
                      <RangeControl
                        label={__(
                          "Scroll Duration (seconds)",
                          "b-testimonials-block",
                        )}
                        value={marqueeSpeed}
                        onChange={(val) =>
                          updateObject("marquee", "speed", val)
                        }
                        min={5}
                        max={120}
                        step={1}
                        allowReset
                        resetFallbackValue={30}
                        help={__(
                          "Time for one full pass. Higher is slower.",
                          "b-testimonials-block",
                        )}
                      />

                      <PanelRow>
                        <Label className="bPlMT0 bPlMB0">
                          {__("Direction:", "b-testimonials-block")}
                        </Label>
                        <SelectControl
                          value={marqueeDirection}
                          onChange={(val) =>
                            updateObject("marquee", "direction", val)
                          }
                          options={[
                            {
                              label: __("Left", "b-testimonials-block"),
                              value: "left",
                            },
                            {
                              label: __("Right", "b-testimonials-block"),
                              value: "right",
                            },
                          ]}
                        />
                      </PanelRow>

                      <ToggleControl
                        className="bPlMT10"
                        label={__("Pause on hover", "b-testimonials-block")}
                        labelPosition="left"
                        checked={marqueePauseOnHover}
                        onChange={(val) =>
                          updateObject("marquee", "pauseOnHover", val)
                        }
                      />

                      <ToggleControl
                        className="bPlMT10"
                        label={__(
                          "Pause while editing",
                          "b-testimonials-block",
                        )}
                        labelPosition="left"
                        checked={pauseInEditor}
                        onChange={(val) =>
                          setAttributes({
                            pauseInEditor: val,
                          })
                        }
                        help={__(
                          "Editor only, so cards hold still while you style them. The marquee keeps scrolling on your site.",
                          "b-testimonials-block",
                        )}
                      />
                    </PanelBody>
                  )}

                  {/* The toast rotates through the reviews on a timer, and that
                      timer was a bare 4000 in Layout.js -- the one setting a
                      live-notification block is really made of. */}
                  {"social-proof-toast" === layout && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Notification", "b-testimonials-block")}
                      initialOpen={false}>
                      <RangeControl
                        label={__(
                          "Rotation Interval (seconds)",
                          "b-testimonials-block",
                        )}
                        value={toastSpeed}
                        onChange={(val) => updateObject("toast", "speed", val)}
                        min={1}
                        max={60}
                        step={1}
                        allowReset
                        resetFallbackValue={4}
                        help={__(
                          "How long each review stays up before the next one.",
                          "b-testimonials-block",
                        )}
                      />

                      <ToggleControl
                        className="bPlMT10"
                        label={__("Pause on hover", "b-testimonials-block")}
                        labelPosition="left"
                        checked={toastPauseOnHover}
                        onChange={(val) =>
                          updateObject("toast", "pauseOnHover", val)
                        }
                        help={__(
                          "Holds the current review while the pointer is over it, so it can be read.",
                          "b-testimonials-block",
                        )}
                      />

                      {/* The same escape hatch the Slider and Marquee panels
                          offer. The rotation now runs on the canvas, which is
                          what the block is; this is for styling one particular
                          review without it cycling away mid-edit. Selecting a
                          card in the Reviews panel also jumps the preview to it. */}
                      <ToggleControl
                        className="bPlMT10"
                        label={__(
                          "Pause while editing",
                          "b-testimonials-block",
                        )}
                        labelPosition="left"
                        checked={pauseInEditor}
                        onChange={(val) =>
                          setAttributes({
                            pauseInEditor: val,
                          })
                        }
                        help={__(
                          "Holds the notification on the card you have selected, on the canvas only. The published page keeps cycling.",
                          "b-testimonials-block",
                        )}
                      />
                    </PanelBody>
                  )}

                  {/* Both of these are what a reader expects an accordion to do,
                      and neither existed: the rows were plain `<details>` with no
                      group and no initial state, so every one could be open at
                      once and none opened on load. */}
                  {"faq-testimonial-accordion" === layout && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Accordion", "b-testimonials-block")}
                      initialOpen={false}>
                      <ToggleControl
                        label={__("One at a time", "b-testimonials-block")}
                        labelPosition="left"
                        checked={!!attributes.faqExclusive}
                        onChange={(val) =>
                          setAttributes({
                            faqExclusive: val,
                          })
                        }
                        help={__(
                          "Opening a row closes the others. Uses the browser's own accordion grouping, so an older browser simply leaves them independent.",
                          "b-testimonials-block",
                        )}
                      />

                      <ToggleControl
                        className="bPlMT10"
                        label={__("Open first row", "b-testimonials-block")}
                        labelPosition="left"
                        checked={!!attributes.faqFirstOpen}
                        onChange={(val) =>
                          setAttributes({
                            faqFirstOpen: val,
                          })
                        }
                        help={__(
                          "The first answer starts expanded. A reader can still close it.",
                          "b-testimonials-block",
                        )}
                      />
                    </PanelBody>
                  )}

                  {/* The stack had next/prev buttons, dots and drag-to-swipe, but
                      no way to advance on its own -- the only multi-item layout
                      that moves and had no autoplay. */}
                  {"testimonials-card-stack" === layout && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Autoplay", "b-testimonials-block")}
                      initialOpen={false}>
                      <ToggleControl
                        label={__("Autoplay", "b-testimonials-block")}
                        labelPosition="left"
                        checked={!!attributes.stackAutoPlay}
                        onChange={(val) =>
                          setAttributes({
                            stackAutoPlay: val,
                          })
                        }
                        help={__(
                          "Advances the deck on its own, and pauses while the pointer is over it. Editor stays still so you can style it.",
                          "b-testimonials-block",
                        )}
                      />

                      {attributes.stackAutoPlay && (
                        <RangeControl
                          className="bPlMT20"
                          label={__("Delay (seconds)", "b-testimonials-block")}
                          value={attributes.stackAutoPlayDelay}
                          onChange={(val) =>
                            setAttributes({
                              stackAutoPlayDelay: val,
                            })
                          }
                          min={1}
                          max={30}
                          step={1}
                          allowReset
                          resetFallbackValue={5}
                        />
                      )}
                    </PanelBody>
                  )}
                </>
              )}

              {"style" === tab.name && (
                <>
                  <ColorsPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    layout={layout}
                    exclude={[...cardRoles, ...textRoles]}
                  />

                  {/* Block Width, Card Height, Block Margin and Card Margin, in
                      the same component the seven bespoke editors render, so the
                      two cannot drift apart. Card Margin used to sit in the Card
                      panel below, which meant gating that panel took it away
                      from the eight layouts whose card it does reach -- it
                      shares Card Height's selector list, not the Card panel's.
                      Its device switch needs nothing passed to it: every switch
                      now reads the editor's preview device, so this panel and
                      the Layout panel on the General tab are on the same one by
                      construction rather than by wiring. */}
                  <SizeSpacingPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    isQuoteDisplay={isQuoteDisplay}
                  />

                  {"undefined" !== typeof attributes.showFilter &&
                    showFilter && (
                      <FilterBarPanel
                        filterStyle={filterStyle}
                        showFilter={showFilter}
                        showSearch={showSearch}
                        setAttributes={setAttributes}
                      />
                    )}

                  {"undefined" !== typeof attributes.showSearch &&
                    showSearch && (
                      <SearchBoxPanel
                        filterStyle={filterStyle}
                        showSpacing={!showFilter}
                        setAttributes={setAttributes}
                      />
                    )}

                  {!!attributes.showMore?.enabled &&
                    supportsShowMore(attributes) && (
                      <ShowMoreStylePanel
                        showMore={attributes.showMore}
                        setAttributes={setAttributes}
                      />
                    )}

                  {/* The poll is the layout `layoutControls.js` gives an empty
                      entry -- no shared panel below reaches it -- so every size
                      it renders was fixed in the stylesheet with nothing in the
                      sidebar to change it. */}
                  {"user-feedback-poll" === layout && (
                    <PollStylePanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* The FAQ layout is denied the Card panel so the [open] row
                      keeps its accent border -- which had also withheld the
                      radius, background, shadow, gap and padding that border
                      colour has nothing to do with. */}
                  {"faq-testimonial-accordion" === layout && (
                    <FaqStylePanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* Gated on the attribute rather than on the layout: the
                      Gradient Border Grid's layout is `default`, the same value
                      the plain grid carries, so there is nothing in `layout` to
                      tell them apart. Only that block declares this one. */}
                  {undefined !== attributes.gradientBorder && (
                    <GradientBorderPanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* The tail's size, position and colours. Gated on the
                      attribute on the same terms as the panel above -- the
                      Speech Bubble Cards block is the only one that declares
                      it, and no other layout draws a tail for it to move. */}
                  {undefined !== attributes.bubbleTail && (
                    <SpeechBubblePanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* The popup a trigger card opens. Everything else on this tab
                      styles the cards in the grid; until the modal's inline
                      styles were moved into the stylesheet, nothing reached the
                      popup itself. */}
                  {"testimonials-popup-modal" === layout && (
                    <PopupModalPanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* The four rules behind this panel name seven selectors:
                      `.bpbtb-layoutSection .bpbtb-single` and six widgets. On the layouts
                      that build their card out of anything else -- timeline,
                      hero, card stack, case study, poll, table, FAQ -- the panel
                      opened and moved nothing. Those layouts paint their card
                      through the palette variables instead, which the Colors
                      panel above already offers. */}
                  {controls.cardBox && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Card", "b-testimonials-block")}
                      initialOpen={false}>
                      <ColorControl
                        className="bPlMB10"
                        label={cardBackgroundLabel}
                        value={cardBackgroundValue}
                        onChange={setCardBackground}
                      />
                      {/* The corner tint over that colour.
                          A radial gradient of the Accent at the top-left, which
                          deepens on hover -- so it reads as a hover effect that
                          cannot be switched off. It had no control of any kind:
                          not the colour, not the strength, and no way to remove
                          it and leave the flat Background Color above. */}
                      <ToggleControl
                        label={__("Corner wash", "b-testimonials-block")}
                        checked={!!attributes.cardWash}
                        onChange={(val) => setAttributes({ cardWash: val })}
                        help={__(
                          "A tint in the card's top-left corner that deepens on hover. Off leaves the Background Color flat.",
                          "b-testimonials-block",
                        )}
                      />

                      {attributes.cardWash && (
                        <>
                          <RangeControl
                            className="bPlMT10"
                            label={__(
                              "Wash Strength (%)",
                              "b-testimonials-block",
                            )}
                            value={attributes.cardWashStrength}
                            onChange={(val) =>
                              setAttributes({ cardWashStrength: val })
                            }
                            min={0}
                            max={300}
                            step={5}
                            allowReset
                            resetFallbackValue={100}
                          />

                          {/* Empty follows the Accent colour, which is what the
                              wash has always been mixed from. */}
                          <ColorControl
                            className="bPlMT10 bPlMB10"
                            label={__("Wash Color", "b-testimonials-block")}
                            value={attributes.cardWashColor}
                            onChange={(val) =>
                              setAttributes({ cardWashColor: val })
                            }
                          />
                        </>
                      )}

                      {/* Per device, like Block Width and Card Height. The
                          padding that suits a three-column desktop grid is a lot
                          of room to give up on a phone, and this was one flat
                          value for every screen. The switch is the editor's own
                          preview device, so it is the same one the other panels
                          use. */}
                      <PanelRow>
                        <Label mt="0">
                          {__("Device:", "b-testimonials-block")}
                        </Label>
                        <Device className="" />
                      </PanelRow>

                      <BoxControl
                        label={__("Padding", "b-testimonials-block")}
                        values={boxForDevice(padding, device)}
                        onChange={(val) =>
                          setAttributes({
                            padding: setBoxForDevice(padding, device, val),
                          })
                        }
                        resetValues={{
                          top: "5px",
                          right: "10px",
                          bottom: "5px",
                          left: "10px",
                        }}
                        units={[pxUnit(3), emUnit(2)]}
                      />

                      <BorderControl
                        className=""
                        label={__("Border", "b-testimonials-block")}
                        value={cardBorderValue}
                        onChange={setCardBorder}
                      />

                      <ShadowControl
                        label={__("Shadow:", "b-testimonials-block")}
                        value={shadow}
                        onChange={(val) =>
                          setAttributes({
                            shadow: val,
                          })
                        }
                        produce={produce}
                      />

                      {/* Hover.
                          The cards already lift and deepen their wash on hover,
                          but none of it could be changed: the wash is derived
                          from Accent, and the stylesheet could not offer a hover
                          background, border or shadow at all -- as the comment on
                          that rule says, the Card panel emits all three at ID
                          specificity, so a `:hover` rule in frontend.scss lost to
                          the resting state every time. Emitted from Style.js
                          instead, where it wins.

                          Every one is empty until set, so a card nobody has
                          touched keeps exactly the lift-and-wash it has today. */}
                      <hr />

                      <Label>{__("Hover:", "b-testimonials-block")}</Label>

                      <ColorControl
                        className="bPlMT10 bPlMB10"
                        label={__("Background Color", "b-testimonials-block")}
                        value={attributes.cardHoverBg}
                        onChange={(val) => setAttributes({ cardHoverBg: val })}
                      />

                      {/* Colour only. Width, style and radius would have to match
                          the resting border to avoid the card resizing under the
                          pointer, so they stay the Border control's above. */}
                      <ColorControl
                        className="bPlMB10"
                        label={__("Border Color", "b-testimonials-block")}
                        value={attributes.cardHoverBorderColor}
                        onChange={(val) =>
                          setAttributes({ cardHoverBorderColor: val })
                        }
                      />

                      <ShadowControl
                        label={__("Shadow:", "b-testimonials-block")}
                        value={attributes.cardHoverShadow}
                        onChange={(val) =>
                          setAttributes({ cardHoverShadow: val })
                        }
                        produce={produce}
                      />

                      {/* 0 is a real choice -- it holds the card still, which is
                          the only way to turn the lift off. */}
                      <RangeControl
                        className="bPlMT10"
                        label={__("Lift (px)", "b-testimonials-block")}
                        value={attributes.cardHoverLift}
                        onChange={(val) =>
                          setAttributes({ cardHoverLift: val })
                        }
                        min={0}
                        max={24}
                        step={1}
                        allowReset
                        resetFallbackValue={3}
                      />

                      {/* How the hover state above animates, rather than
                          snapping. Both are empty until set, so an untouched
                          card keeps its current instant hover. */}
                      <RangeControl
                        className="bPlMT10"
                        label={__(
                          "Transition Duration (ms)",
                          "b-testimonials-block",
                        )}
                        value={attributes.cardHoverTransitionDuration}
                        onChange={(val) =>
                          setAttributes({ cardHoverTransitionDuration: val })
                        }
                        min={0}
                        max={1000}
                        step={50}
                        allowReset
                        resetFallbackValue={200}
                      />

                      <SelectControl
                        className="bPlMT10"
                        label={__("Transition Easing", "b-testimonials-block")}
                        value={attributes.cardHoverTransitionEasing || ""}
                        options={[
                          {
                            label: __("Ease", "b-testimonials-block"),
                            value: "",
                          },
                          {
                            label: __("Ease In", "b-testimonials-block"),
                            value: "ease-in",
                          },
                          {
                            label: __("Ease Out", "b-testimonials-block"),
                            value: "ease-out",
                          },
                          {
                            label: __("Ease In Out", "b-testimonials-block"),
                            value: "ease-in-out",
                          },
                          {
                            label: __("Linear", "b-testimonials-block"),
                            value: "linear",
                          },
                          {
                            label: __("Bounce", "b-testimonials-block"),
                            value: "cubic-bezier(0.34, 1.56, 0.64, 1)",
                          },
                        ]}
                        onChange={(val) =>
                          setAttributes({
                            cardHoverTransitionEasing: val || undefined,
                          })
                        }
                      />
                    </PanelBody>
                  )}

                  {controls.image && rendersPart("img") && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Image", "b-testimonials-block")}
                      initialOpen={false}>
                      {/* Shares the device switch with the Layout and Width &
                          Height panels, so the device being edited does not
                          differ between them. */}
                      <PanelRow>
                        <Label mt="0">
                          {__("Device:", "b-testimonials-block")}
                        </Label>
                        <Device className="" />
                      </PanelRow>

                      <PanelRow>
                        <NumberControl
                          className="bPlMT10"
                          label={__("Width:", "b-testimonials-block")}
                          labelPosition="left"
                          value={imageSize("width", device)}
                          onChange={(val) => setImageSize("width", val)}
                        />

                        <NumberControl
                          className="bPlMT10"
                          label={__("Height:", "b-testimonials-block")}
                          labelPosition="left"
                          value={imageSize("height", device)}
                          onChange={(val) => setImageSize("height", val)}
                        />
                      </PanelRow>

                      <p className="components-base-control__help">
                        {__(
                          "Leave tablet and mobile empty to follow the desktop size.",
                          "b-testimonials-block",
                        )}
                      </p>
                      {/* Size reaches every layout's avatar; the border rule is
                          still scoped to `.bpbtb-single .bpbtb-img`. On the three layouts
                          that draw their own avatar -- case study, toast, avatar
                          list -- it therefore moved nothing, and widening it
                          would repaint rings those layouts define themselves
                          (the avatar list's `--bpbtb-border` ring, the toast's
                          circle). Hidden there rather than half-working. */}
                      {!controls.imageBorder &&
                        AVATAR_CIRCLE_LAYOUTS[layout] &&
                        "undefined" !== typeof attributes.avatarCircle && (
                          <AvatarCircleControls
                            layout={layout}
                            avatarCircle={attributes.avatarCircle}
                            setAttributes={setAttributes}
                          />
                        )}

                      {/* The circle around the photo is two things: a thin
                          border line (imgBorder) and a softer ring outside it
                          (avatarRing). The only way to reach the line used to
                          be the pencil icon of BorderControl, which people
                          did not spot, so its width and colour get plain
                          controls here. Both write the same imgBorder object
                          the pencil does, so the two always agree. */}
                      {controls.imageBorder && (
                        <>
                          <p className="bpbtbPanelHeading">
                            <strong>
                              {__("Avatar Circle", "b-testimonials-block")}
                            </strong>
                          </p>

                          <RangeControl
                            label={__(
                              "Circle Line Width (px)",
                              "b-testimonials-block",
                            )}
                            value={parseInt(imgBorderValue.width, 10) || 0}
                            onChange={(val) =>
                              setAttributes({
                                imgBorder: {
                                  ...imgBorderValue,
                                  width: `${val || 0}px`,
                                  style: imgBorderValue.style || "solid",
                                },
                              })
                            }
                            min={0}
                            max={10}
                            step={1}
                            help={__(
                              "The thin line right around the photo. Set it to 0 to hide it.",
                              "b-testimonials-block",
                            )}
                          />

                          <ColorControl
                            className="bPlMB10"
                            label={__(
                              "Circle Line Color",
                              "b-testimonials-block",
                            )}
                            value={imgBorderValue.color || ""}
                            onChange={(val) =>
                              setAttributes({
                                imgBorder: {
                                  ...imgBorderValue,
                                  color: val,
                                  style: imgBorderValue.style || "solid",
                                  // A colour with no width draws nothing.
                                  width:
                                    parseInt(imgBorderValue.width, 10) > 0
                                      ? imgBorderValue.width
                                      : "1px",
                                },
                              })
                            }
                          />

                          <BorderControl
                            className=""
                            label={__(
                              "More border options",
                              "b-testimonials-block",
                            )}
                            value={imgBorder}
                            onChange={(val) =>
                              setAttributes({
                                imgBorder: val,
                              })
                            }
                          />
                          <p className="bpbtbHint">
                            {__(
                              "Click the pencil for the line style and the corners. Lower the corner radius for a square photo.",
                              "b-testimonials-block",
                            )}
                          </p>
                        </>
                      )}
                      {/* The tinted halo outside the border above.
                          It is a `box-shadow`, not a border -- the Border control
                          owns that -- and it had no control at all: a fixed 3px
                          of the Accent at 18% alpha, with no way to recolour,
                          resize or remove it. Same gate as the Border, since the
                          rule behind it names the same element. */}
                      {controls.imageBorder && (
                        <>
                          <ToggleControl
                            className="bPlMT10"
                            label={__("Outer ring", "b-testimonials-block")}
                            checked={!!attributes.avatarRing}
                            onChange={(val) =>
                              setAttributes({ avatarRing: val })
                            }
                            help={__(
                              "The wider, softer circle outside the line. Turn it off for a plain photo.",
                              "b-testimonials-block",
                            )}
                          />

                          {attributes.avatarRing && (
                            <>
                              <RangeControl
                                className="bPlMT10"
                                label={__(
                                  "Ring Width (px)",
                                  "b-testimonials-block",
                                )}
                                value={attributes.avatarRingWidth}
                                onChange={(val) =>
                                  setAttributes({ avatarRingWidth: val })
                                }
                                min={0}
                                max={20}
                                step={1}
                                allowReset
                                resetFallbackValue={3}
                              />

                              {/* Empty follows the Accent colour at the alpha it
                                  ships with, which is what it has always done. */}
                              <ColorControl
                                className="bPlMT10"
                                label={__("Ring Color", "b-testimonials-block")}
                                value={attributes.avatarRingColor}
                                onChange={(val) =>
                                  setAttributes({ avatarRingColor: val })
                                }
                              />
                              <p className="bpbtbHint">
                                {__(
                                  "No color picked? The ring uses a light tint of your accent color.",
                                  "b-testimonials-block",
                                )}
                              </p>
                            </>
                          )}
                        </>
                      )}
                    </PanelBody>
                  )}

                  {controls.nameStyle && rendersPart("name") && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={nameLabel}
                      initialOpen={false}>
                      <Typography
                        className="bPlMT10"
                        label={__("Typography", "b-testimonials-block")}
                        value={nameTypo}
                        onChange={(val) =>
                          setAttributes({
                            nameTypo: val,
                          })
                        }
                        produce={produce}
                      />

                      {/* The bubble paints the name in the accent colour. */}
                      {"testimonials-floating-bubble" !== layout && (
                        <ColorControl
                          className="bPlMB10"
                          label={__("Color", "b-testimonials-block")}
                          value={textColorValue("titleColor", nameColor)}
                          onChange={setTextColor("titleColor", "nameColor")}
                        />
                      )}
                    </PanelBody>
                  )}

                  {controls.degStyle && rendersPart("deg") && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={degLabel}
                      initialOpen={false}>
                      <Typography
                        className="bPlMT10"
                        label={__("Typography", "b-testimonials-block")}
                        value={degTypo}
                        onChange={(val) =>
                          setAttributes({
                            degTypo: val,
                          })
                        }
                        produce={produce}
                      />

                      <ColorControl
                        className="bPlMB10"
                        label={__("Color", "b-testimonials-block")}
                        value={textColorValue("mutedColor", degColor)}
                        onChange={setTextColor("mutedColor", "degColor")}
                      />

                      {/* The short rule under the designation. Only Theme 1
                            draws one, so showing these anywhere else would be
                            three more controls that move nothing. */}
                      {!isQuoteDisplay && "theme_1" === theme && (
                        <>
                          <Label className="bPlMT20">
                            {__("Divider", "b-testimonials-block")}
                          </Label>

                          <ColorControl
                            className="bPlMB10"
                            label={__("Color", "b-testimonials-block")}
                            value={degDivider?.color || ""}
                            onChange={(val) =>
                              setAttributes({
                                degDivider: {
                                  ...degDivider,
                                  color: val,
                                },
                              })
                            }
                          />

                          <RangeControl
                            label={__("Thickness", "b-testimonials-block")}
                            value={degDivider?.width}
                            onChange={(val) =>
                              setAttributes({
                                degDivider: {
                                  ...degDivider,
                                  width: val,
                                },
                              })
                            }
                            min={0}
                            max={10}
                            allowReset
                            help={__(
                              "0 removes the divider.",
                              "b-testimonials-block",
                            )}
                          />

                          <RangeControl
                            label={__("Length", "b-testimonials-block")}
                            value={degDivider?.length}
                            onChange={(val) =>
                              setAttributes({
                                degDivider: {
                                  ...degDivider,
                                  length: val,
                                },
                              })
                            }
                            min={0}
                            max={200}
                            allowReset
                          />
                        </>
                      )}
                    </PanelBody>
                  )}

                  {/* Straight after Badge Title and Review Count, which are the
                      other two lines of the same widget. Absent on the Verified
                      Buyer seal, the one badge that renders no score -- and on
                      a badge currently showing Review quotes instead, which
                      renders no score either: quote cards have their own,
                      unrelated star row and no score at all. */}
                  {SCORED_BADGE_LAYOUTS.includes(layout) && !isQuoteDisplay && (
                    <BadgeScorePanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* Only the five whose mark is a fixed trademark. The other
                      two badges draw a real icon slot, so their size is the
                      Icon panel's Icon Size. Also absent in Review quotes mode:
                      quote cards show reviewer avatars, never the platform's
                      brand mark. */}
                  {BRAND_LOGO_LAYOUTS.includes(layout) && !isQuoteDisplay && (
                    <BadgeLogoPanel
                      attributes={attributes}
                      setAttributes={setAttributes}
                    />
                  )}

                  {/* The rating colour is written inline by getStar rather than
                      through a selector, so it applies wherever a Themes/* card
                      draws the stars -- including the three layouts whose review
                      text this panel cannot reach. The panel is named for
                      whichever half is left. */}
                  {(hasTextStyle || hasRatingColor) && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={
                        hasTextStyle
                          ? __("Review Text", "b-testimonials-block")
                          : __("Rating", "b-testimonials-block")
                      }
                      initialOpen={false}>
                      {hasTextStyle && (
                        <>
                          <Typography
                            className="bPlMT10"
                            label={__("Typography", "b-testimonials-block")}
                            value={textTypo}
                            onChange={(val) =>
                              setAttributes({
                                textTypo: val,
                              })
                            }
                            produce={produce}
                          />

                          <ColorControl
                            className="bPlMB10"
                            label={__("Color", "b-testimonials-block")}
                            value={textColorValue("bodyColor", textColor)}
                            onChange={setTextColor("bodyColor", "textColor")}
                          />
                        </>
                      )}

                      {hasRatingColor && (
                        <>
                          <ColorControl
                            className="bPlMB10"
                            label={__(
                              "Rating Icon Color",
                              "b-testimonials-block",
                            )}
                            value={textColorValue("ratingColor", starIconColor)}
                            onChange={setTextColor(
                              "ratingColor",
                              "starIconColor",
                            )}
                          />

                          {/* The colour has always been here; the size never
                              was. `getStar` renders the star as an inline SVG
                              with `width="15px" height="15px"` written on the
                              element, so the size lived in the icon markup
                              rather than in any attribute -- the one dimension
                              of a rating an author is most likely to want.

                              Left empty rather than defaulted to 15: the layouts
                              do not agree on a star size to begin with (the
                              compact card sizes its own at 14px), so a default
                              here would quietly resize several of them. */}
                          <RangeControl
                            className="bPlMB10"
                            label={__(
                              "Rating Icon Size (px)",
                              "b-testimonials-block",
                            )}
                            value={starSize}
                            onChange={(val) =>
                              setAttributes({
                                starSize: val,
                              })
                            }
                            min={8}
                            max={48}
                            step={1}
                            allowReset
                            resetFallbackValue={undefined}
                            help={__(
                              "Leave empty to keep each layout's own star size.",
                              "b-testimonials-block",
                            )}
                          />
                        </>
                      )}
                    </PanelBody>
                  )}

                  {/* `expandedTypo` was declared here and in Style.js but was
                        only ever used to emit a Google Font link -- nothing
                        selected the font, and nothing styled the button.
                        Quote cards grow their own Read more/less button once
                        `quoteTextLength` cuts a review short -- same role,
                        same three attributes, now newly registered on these
                        two blocks (see block.json) rather than the
                        Elements-panel toggle that gates it elsewhere. */}
                  {(isQuoteDisplay || (hasExcerpt && elements?.expandBtn)) && (
                    <PanelBody
                      className="bPlPanelBody"
                      title={__("Expand / Less Button", "b-testimonials-block")}
                      initialOpen={false}>
                      <Typography
                        className="bPlMT10"
                        label={__("Typography", "b-testimonials-block")}
                        value={expandedTypo}
                        onChange={(val) =>
                          setAttributes({
                            expandedTypo: val,
                          })
                        }
                        produce={produce}
                      />

                      <ColorControl
                        className="bPlMB10"
                        label={__("Color", "b-testimonials-block")}
                        value={expandColor}
                        onChange={(val) =>
                          setAttributes({
                            expandColor: val,
                          })
                        }
                      />

                      <ColorControl
                        className="bPlMB10"
                        label={__("Hover Color", "b-testimonials-block")}
                        value={expandHoverColor}
                        onChange={(val) =>
                          setAttributes({
                            expandHoverColor: val,
                          })
                        }
                      />
                    </PanelBody>
                  )}

                  {/* The header strip rule is scoped to `.bpbtb-theme_2 .bpbtb-single .bpbtb-top`
                      and the two masonry wrappers, so it needs the theme class
                      on the layout's own wrapper -- which only the layouts in
                      `.bpbtb-layoutSection` put there. */}
                  {controls.topStrip &&
                    (theme === "theme_2" || "masonry" === arrangement) && (
                      <PanelBody
                        className="bPlPanelBody"
                        title={__("Header Strip", "b-testimonials-block")}
                        initialOpen={false}>
                        <ColorControl
                          className="bPlMB10"
                          label={__("Background Color", "b-testimonials-block")}
                          value={grid2Bg}
                          onChange={(val) =>
                            setAttributes({
                              grid2Bg: val,
                            })
                          }
                        />

                        <BoxControl
                          label={__("Padding", "b-testimonials-block")}
                          values={grid2Padding}
                          onChange={(val) =>
                            setAttributes({
                              grid2Padding: val,
                            })
                          }
                          resetValues={{
                            top: "10px",
                            right: "10px",
                            bottom: "10px",
                            left: "10px",
                          }}
                          units={[pxUnit(3), emUnit(2)]}
                        />

                        {/* `grid2Border` was declared by the parent block and read
                            by nothing: no control set it and no rule used it, so the
                            header strip could be tinted and padded but never
                            outlined. */}
                        <BorderControl
                          label={__("Border", "b-testimonials-block")}
                          value={grid2Border}
                          onChange={(val) =>
                            setAttributes({
                              grid2Border: val,
                            })
                          }
                        />

                        {/* The wash painted over the colour above.
                            Without these two the Background Color moved and the
                            accent tint on top of it did not, so the strip read as
                            though it had no colour control at all. They used to
                            live in the Gradient Border Grid's own panel, which
                            left every other Theme 2 layout -- the coverflow
                            carousel among them -- with a fixed wash. */}
                        <ToggleControl
                          className="bPlMT10"
                          label={__("Accent wash", "b-testimonials-block")}
                          checked={!!attributes.headerWash}
                          onChange={(val) => setAttributes({ headerWash: val })}
                          help={__(
                            "A gradient of the Accent color over the strip. Off leaves the Background Color on its own.",
                            "b-testimonials-block",
                          )}
                        />

                        {attributes.headerWash && (
                          <RangeControl
                            className="bPlMT10"
                            label={__(
                              "Wash Strength (%)",
                              "b-testimonials-block",
                            )}
                            value={attributes.headerWashStrength}
                            onChange={(val) =>
                              setAttributes({ headerWashStrength: val })
                            }
                            min={0}
                            max={300}
                            step={5}
                            allowReset
                            resetFallbackValue={100}
                            help={__(
                              "100% is the shipped tint. Lower lets the Background Color through; higher deepens it.",
                              "b-testimonials-block",
                            )}
                          />
                        )}
                      </PanelBody>
                    )}
                </>
              )}
            </>
          )}
        </TabPanel>
      </InspectorControls>

      {!isSingleItemBlock && (
        <BlockControls>
          <ToolbarGroup className="bPlToolbar">
            <ToolbarButton
              label={__("Add New Item", "b-testimonials-block")}
              onClick={addItem}>
              <Dashicon icon="plus" size={23} />
            </ToolbarButton>
          </ToolbarGroup>
        </BlockControls>
      )}
    </>
  );
};
export default Settings;
