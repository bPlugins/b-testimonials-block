import { lazy, Suspense, useState, useEffect, useRef } from "react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";

import Default from "../Themes/Default";
import ThemeOne from "../Themes/ThemeOne";
import ThemeTwo from "../Themes/ThemeTwo";
import ThemeThree from "../Themes/ThemeThree";
import ThemeFour from "../Themes/ThemeFour";
import ThemeFive from "../Themes/ThemeFive";
import ThemeSix from "../Themes/ThemeSix";
// Swiper loads only on pages that show a slider.
const Slider = lazy(() =>
  import(/* webpackChunkName: "bpbtb-slider" */ "./Slider")
);
import Marquee from "./Marquee";
import BeforeAfterSlider from "../BeforeAfterSlider";
import TestimonialForm from "../TestimonialForm";

import { __, sprintf } from "@wordpress/i18n";
import { __ as wpI18n } from "@wordpress/i18n";

import { clickable, editorClickable } from "../../../utils/a11y";
import { htmlTagsStrip, safeHttpUrl } from "../../../utils/functions";
import BlockIcon from "../BlockIcon";
import VideoCard from "../VideoCard";
import AudioPlayer from "../AudioPlayer";
import { getIcon } from "../../../utils/blockIcons";
import {
  TRUST_BADGE_ART,
  getTrustBadgeArt,
} from "../../../utils/trustBadgeArt";
import {
  ARRANGEMENTS,
  resolveArrangement,
} from "../../../utils/layoutFeatures";
import {
  isReviewBadge,
  resolveBadge,
  resolveQuotes,
} from "../../../utils/reviewSources";
import { DEFAULT_AVATAR } from "../../../utils/defaultAvatar";
import {
  caseSampleTexts,
  isSampleData,
  isSampleSection,
  SAMPLE_COUNT,
} from "../../../utils/sampleData";


// Whole stars from 0 to 5, whatever the saved value is.
const starCountOf = (rating) =>
  Math.min(5, Math.max(0, Math.round(Number(rating)) || 0));

// A card's rating. null is a saved testimonial that came without one.
const itemRating = ({ rating }) => (null === rating ? 0 : rating || 5);

const FeedbackPoll = ({ attributes = {}, isBackend, bt, bd }) => {
  const [picked, setPicked] = useState(null);

  const minVal =
    Math.max(0, Number(attributes.minScore ?? 0) || 0);
  const maxVal =
    Math.min(10, Number(attributes.maxScore ?? 10));
  const lowLbl =
    attributes.lowLabel !== undefined ? attributes.lowLabel : __("Not likely", "b-testimonials-block");
  const highLbl =
    attributes.highLabel !== undefined ? attributes.highLabel : __("Very likely", "b-testimonials-block");

  const pollNumbers = [];
  for (let i = minVal; i <= maxVal; i++) {
    pollNumbers.push(i);
  }

  const previewing = isBackend && picked !== null;

  return (
    <div
      className="btb-poll-wrapper"
      data-endpoint={attributes.pollEndpoint || ""}
      data-rest-nonce={attributes.pollRestNonce || ""}>
      <h4 className="btb-poll-title">
        {bt || __("How likely are you to recommend us?", "b-testimonials-block")}
      </h4>
      <p className="btb-poll-desc">{bd || __("Net Promoter Score Survey", "b-testimonials-block")}</p>
      <div className="btb-poll-scale">
        {lowLbl && <span className="btb-poll-label-low">{lowLbl}</span>}
        <div
          className="btb-poll-buttons"
          role="group"
          aria-label={
            bt ||
            __("How likely are you to recommend us?", "b-testimonials-block")
          }>
          {pollNumbers.map((n) => (
            <button
              key={n}
              type="button"
              className={
                previewing && picked === n
                  ? "btb-poll-num-btn is-selected"
                  : "btb-poll-num-btn"
              }
              data-mark={n}
              aria-pressed={previewing && picked === n ? "true" : "false"}
              aria-label={sprintf(
                /* translators: 1: chosen score, 2: highest score on the scale */
                __("Score %1$s of %2$s", "b-testimonials-block"),
                String(n),
                String(pollNumbers[pollNumbers.length - 1]),
              )}
              onClick={isBackend ? () => setPicked(n) : undefined}>
              {n}
            </button>
          ))}
        </div>
        {highLbl && <span className="btb-poll-label-high">{highLbl}</span>}
      </div>
      <div
        className="btb-poll-response-msg"
        style={{ display: previewing ? "block" : "none" }}>
        {previewing
          ? __("Preview only: votes are recorded on the published page.", "b-testimonials-block")
          : ""}
      </div>
    </div>
  );
};

const SocialProofToast = ({
  items = [],
  bt,
  bd,
  isBackend,
  activeIndex,
  toast = {},
  pauseInEditor = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const isPaused = isBackend && pauseInEditor;


  useEffect(() => {
    if (isBackend && activeIndex < items.length) {
      setCurrentIndex(activeIndex);
    }
  }, [isBackend, activeIndex, items.length]);


  const { speed = 4, pauseOnHover = false } = toast || {};
  const delay = Math.max(1, Number(speed) || 4) * 1000;

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    if (pauseOnHover && isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, delay);
    return () => clearInterval(interval);
  }, [isPaused, items.length, delay, pauseOnHover, isHovered]);


  const activeItemIndex = isPaused
    ? activeIndex < items.length
      ? activeIndex
      : 0
    : currentIndex < items.length
    ? currentIndex
    : 0;
  const currentItem = items[activeItemIndex] || {};

  return (
    <div
      className="btb-toast-wrapper"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      {...(pauseOnHover
        ? {
            onMouseEnter: () => setIsHovered(true),
            onMouseLeave: () => setIsHovered(false),
          }
        : {})}>
      <div className="btb-toast-card" key={activeItemIndex}>
        <div className="btb-toast-avatar">
          <img
            src={
              currentItem.img?.url ||
              DEFAULT_AVATAR
            }
            alt={currentItem.name || ""}
          />
        </div>
        <div className="btb-toast-body">
          <p className="btb-toast-text">
            {htmlTagsStrip(currentItem.reviewText) ||
              bt ||
              __("Someone just left a 5-star review!", "b-testimonials-block")}
          </p>
          <span className="btb-toast-meta">
            {currentItem.name || "John Doe"}, {bd || __("Just now", "b-testimonials-block")}
          </span>
        </div>
      </div>
    </div>
  );
};

const Layout = ({
  itemsEls = [],
  ToolbarButton,
  MediaUpload,
  MediaUploadCheck,
  attributes = {},
  setActiveIndex,
  activeIndex = 0,
  updateItem,
  isBackend = false,
  previewDevice = "Desktop",
  __: propI18n,
  RichText,
  SandBox,
}) => {
  const __ = propI18n || wpI18n;
  const {
    items = [],
    columnGap = "30px",
    rowGap = "40px",
    layout = "default",
    theme = "default",
    columns = { desktop: 3, tablet: 2, mobile: 1 },
  } = attributes || {};
  const {
    desktop = 3,
    tablet = 2,
    mobile = 1,
  } = columns && typeof columns === "object"
    ? columns
    : { desktop: 3, tablet: 2, mobile: 1 };

  const previewCols =
    isBackend && "Tablet" === previewDevice
      ? tablet
      : isBackend && "Mobile" === previewDevice
      ? mobile
      : desktop;

  const arrangement = resolveArrangement(attributes);

  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState(0);
  const [cardStackIdx, setCardStackIdx] = useState(0);
  const [activeModalItem, setActiveModalItem] = useState(null);
  const [stackHovered, setStackHovered] = useState(false);
  const [expandedQuoteIds, setExpandedQuoteIds] = useState({});
  // Facebook photo links expire, so a photo that fails falls back to the initial.
  const [brokenAvatarIds, setBrokenAvatarIds] = useState({});


  const modalRef = useRef(null);
  const modalOpenerRef = useRef(null);

  useEffect(() => {
    if (!activeModalItem) {
      return undefined;
    }

    modalOpenerRef.current =
      typeof document !== "undefined" ? document.activeElement : null;

    const dialog = modalRef.current;

    if (dialog) {
      dialog.focus();
    }

    const onKeyDown = (e) => {
      if ("Escape" === e.key) {
        e.stopPropagation();
        setActiveModalItem(null);
        return;
      }

      if ("Tab" !== e.key || !dialog) {
        return;
      }

      const focusable = dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (!focusable.length) {
        e.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);

      // Back where they came from, so the page does not silently jump to the
      // top when the dialog goes away.
      if (modalOpenerRef.current && modalOpenerRef.current.focus) {
        modalOpenerRef.current.focus();
      }
    };
  }, [activeModalItem]);

  const stackAutoPlay = !!attributes?.stackAutoPlay;
  const stackDelay =
    Math.max(1, Number(attributes?.stackAutoPlayDelay) || 5) * 1000;
  const stackCount = items.length;

  useEffect(() => {
    if ("testimonials-card-stack" !== layout) return;
    if (isBackend || !stackAutoPlay || stackCount <= 1) return;
    if (stackHovered) return;

    const timer = setInterval(() => {
      setCardStackIdx((prev) => (prev + 1) % stackCount);
    }, stackDelay);

    return () => clearInterval(timer);
  }, [layout, isBackend, stackAutoPlay, stackDelay, stackCount, stackHovered]);
  const itemProps = {
    attributes,
    setActiveIndex,
    activeIndex,
    updateItem,
    isBackend,
    __,
    RichText,
    MediaUpload,
    MediaUploadCheck,
    ToolbarButton,
  };

  // Dynamic badge attributes (from block.json / sidebar settings)
  const bt = attributes.badgeTitle || "";
  const bd = attributes.badgeDesc || "";
  const bs = attributes.badgeScore || "";
  const bc = attributes.badgeCount || "";

  // === Theme selector (shared by all testimonial-items layouts) ===
  const themeSelect = (item, index) => {
    const itemProp = {
      item: item || {},
      index,
      itemEls: itemsEls?.[index] || {},
      ...itemProps,
    };
    switch (theme) {
      case "theme_1":
        return <ThemeOne {...itemProp} />;
      case "theme_2":
        return <ThemeTwo {...itemProp} />;
      case "theme_3":
        return <ThemeThree {...itemProp} />;
      case "theme_4":
        return <ThemeFour {...itemProp} />;
      case "theme_5":
        return <ThemeFive {...itemProp} />;
      case "theme_6":
        return <ThemeSix {...itemProp} />;
      default:
        return <Default {...itemProp} />;
    }
  };

  // ================================================================
  //  CATEGORY D: Badge / Score Widgets (fully custom JSX, dynamic)
  // ================================================================

  // Helper to calculate dynamic rating stats from items array
  const computedStats = (() => {
    const rated = (Array.isArray(items) ? items : []).filter(
      (it) => null !== it?.rating,
    );
    const total = rated.length;
    if (total === 0) {
      return {
        total: 0,
        avg: "5.0",
        countText: "",
        counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      };
    }
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    rated.forEach((it) => {
      const rawVal = Number(it?.rating ?? 5);
      const r = Math.min(5, Math.max(1, isNaN(rawVal) ? 5 : rawVal));
      const rounded = Math.round(r);
      counts[rounded] = (counts[rounded] || 0) + 1;
      sum += r;
    });
    const avg = (sum / total).toFixed(1);
    return {
      total,
      avg,
      /* translators: %d: number of reviews */
      countText: sprintf(__("Based on %d reviews", "b-testimonials-block"), total),
      counts,
    };
  })();

  const showsSample = isSampleData(
    attributes,
    // These show testimonials, with or without a rating.
    ["social-proof-toast", "comparison-testimonial-table", "case-study-card"].includes(layout)
      ? items?.length
      : computedStats.total,
  );

  if (showsSample && !isBackend) {
    return null;
  }

  // Saved testimonials that all came without a rating: there is no figure to show.
  const unrated =
    "cpt" === attributes.dataSource && items?.length > 0 && !computedStats.total;
  const typedFigure =
    "star-rating-bars" === layout
      ? [5, 4, 3, 2, 1].some((star) => attributes[`star${star}Count`])
      : bs;

  if (unrated && !typedFigure && ["rating-summary", "star-rating-bars"].includes(layout)) {
    return isBackend ? (
      <p className="btb-badge-sample-note">
        {__(
          "The testimonials shown here have no rating yet, so this block stays off the live page.",
          "b-testimonials-block",
        )}
      </p>
    ) : null;
  }

  // A new block with its own figures never fills the gaps with sample ones.
  const ownFigures = unrated || (undefined !== attributes.sample && !showsSample);

  const badge = isReviewBadge(layout)
    ? resolveBadge(layout, attributes, computedStats)
    : null;

  const badgeTitleEl = () => {
    const heading = <h4 className="btb-badge-title">{badge.title}</h4>;

    if (isBackend && badge.isDemo && (badge.thirdParty || ownFigures)) {
      return (
        <>
          {heading}
          <p className="btb-badge-sample-note">
            {__(
              "Sample score. Connect the platform or type your score; until then this badge stays off the live page.",
              "b-testimonials-block",
            )}
          </p>
        </>
      );
    }

    if (isBackend || !badge.url || attributes.showLiveLink === false) {
      return heading;
    }

    return (
      <a
        className="btb-badge-title-link"
        href={safeHttpUrl(badge.url)}
        target="_blank"
        rel="noopener noreferrer">
        {heading}
      </a>
    );
  };

  /**
   * The five-star row under a badge's score.
   *
   * `badge.ratingValue` is the raw 0-5 number resolveBadge() worked `badge.score`
   * out of -- this used to be a literal "★★★★★" at each of the six call sites
   * below, so a Page at 4.4 stars drew the same five filled stars as one at 5.0.
   * Rounded to the nearest whole star, same as a quote card's own row just below.
   *
   * @return {JSX.Element}
   */
  const badgeStarsEl = () => {
    const filled = starCountOf(badge?.ratingValue ?? 5);

    return (
      <span className="stars">
        {"★".repeat(filled)}
        {"☆".repeat(5 - filled)}
      </span>
    );
  };


  const quoteCardsEl = (quotes) => (
    <div className="btb-quote-widget">
      <div className="btb-quote-grid">
        {quotes.map((review) => {
          const avatarEl = review.avatarUrl && !brokenAvatarIds[review.id] ? (
            <img
              className="btb-quote-avatar-img"
              src={review.avatarUrl}
              alt=""
              width="32"
              height="32"
              loading="lazy"
              onError={() =>
                setBrokenAvatarIds((ids) => ({ ...ids, [review.id]: true }))
              }
            />
          ) : (
            <span className="btb-quote-avatar" aria-hidden="true">
              {(review.author || "?").trim().charAt(0).toUpperCase()}
            </span>
          );

          const canLinkAuthor = !isBackend && !!review.authorUrl;
          const text = review.text || "";
          const limit = Math.max(1, Number(attributes.quoteTextLength) || 150);
          const isExpanded = !!expandedQuoteIds[review.id];
          const isLong = text.length > limit;
          const shownText =
            isLong && !isExpanded ? `${text.slice(0, limit).trim()}...` : text;

          return (
            <div className="btb-quote-card" key={review.id}>
              <div
                className={
                  "btb-quote-clip" + (isExpanded ? " is-expanded" : "")
                }>
                <div className="btb-quote-header">
                  {false !== attributes.showQuoteAvatar &&
                    (canLinkAuthor ? (
                      <a
                        className="btb-quote-avatar-link"
                        href={safeHttpUrl(review.authorUrl)}
                        target="_blank"
                        rel="noopener noreferrer">
                        {avatarEl}
                      </a>
                    ) : (
                      avatarEl
                    ))}
                  <div className="btb-quote-who">
                    {canLinkAuthor ? (
                      <a
                        className="btb-quote-name-link"
                        href={safeHttpUrl(review.authorUrl)}
                        target="_blank"
                        rel="noopener noreferrer">
                        <span className="btb-quote-name">{review.author}</span>
                      </a>
                    ) : (
                      <span className="btb-quote-name">{review.author}</span>
                    )}
                    {!!review.time && (
                      <span className="btb-quote-time">{review.time}</span>
                    )}
                  </div>
                </div>
  
                {review.recommendationType ? (
                  <span
                    className={
                      "btb-quote-recommend" +
                      ("negative" === review.recommendationType
                        ? " is-negative"
                        : "")
                    }>
                    {"negative" === review.recommendationType
                      ? __("Not Recommended", "b-testimonials-block")
                      : __("Recommended", "b-testimonials-block")}
                  </span>
                ) : (
                  !!review.rating && (
                    <span className="btb-quote-stars" aria-hidden="true">
                      {"★".repeat(starCountOf(review.rating))}
                      {"☆".repeat(5 - starCountOf(review.rating))}
                    </span>
                  )
                )}
                <p className="btb-quote-text">
                  {false !== attributes.showQuoteMarks
                    ? `"${shownText}"`
                    : shownText}
                </p>
              </div>
              {isLong && (
                <button
                  type="button"
                  className="btb-quote-expand-btn"
                  aria-expanded={isExpanded ? "true" : "false"}
                  onClick={() =>
                    setExpandedQuoteIds((prev) => ({
                      ...prev,
                      [review.id]: !prev[review.id],
                    }))
                  }>
                  {isExpanded
                    ? __("Read less", "b-testimonials-block")
                    : __("Read more", "b-testimonials-block")}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!isBackend && badge?.url && attributes.showLiveLink !== false && (
        <a
          className="btb-quote-more-link"
          href={safeHttpUrl(badge.url)}
          target="_blank"
          rel="noopener noreferrer">
          {sprintf(
            /* translators: %s: platform title, e.g. "Google Reviews" */
            __("See more reviews on %s", "b-testimonials-block"),
            badge.title,
          )}
        </a>
      )}
    </div>
  );

  const quotesEl = (() => {
    if ("quotes" !== attributes.displayMode) {
      return null;
    }

    const quotes = resolveQuotes(attributes);

    return quotes.length ? quoteCardsEl(quotes) : null;
  })();

  // `liveFetch` marks a Google rating. With none to show and none typed, the
  // widget must not put another figure under Google's name.
  const noGoogleRating =
    attributes.liveFetch && !badge?.isLive && !attributes.badgeScore;

  if (
    !isBackend &&
    ((badge?.isDemo && (badge.thirdParty || ownFigures)) || noGoogleRating) &&
    !quotesEl
  ) {
    return null;
  }

  if (layout === "google-review-badge") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-google-badge">
        <div className="btb-badge-header">
          <svg
            className="btb-badge-brand-logo"
            viewBox="0 0 24 24"
            width="36"
            height="36">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "capterra-review-badge") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-capterra-badge">
        <div className="btb-badge-header">
          <svg
            className="btb-badge-brand-logo"
            viewBox="0 0 24 24"
            width="36"
            height="36">
            <path fill="#FF9D28" d="M2 2h9v9H2z" />
            <path fill="#68C5ED" d="M13 2h9v9h-9z" />
            <path fill="#044D80" d="M2 13h9v9H2z" />
            <path fill="#E54747" d="M13 13h9v9h-9z" />
          </svg>
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "facebook-review-badge") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-facebook-badge">
        <div className="btb-badge-header">
          <svg
            className="btb-badge-brand-logo"
            viewBox="0 0 24 24"
            width="36"
            height="36">
            <path
              fill="#1877F2"
              d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
            />
          </svg>
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "trustpilot-review-badge") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-trustpilot-badge">
        <div className="btb-badge-header">
          <svg
            className="btb-badge-brand-logo"
            viewBox="0 0 24 24"
            width="36"
            height="36">
            <path
              fill="#00B67A"
              d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "g2-review-badge") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-g2-badge">
        <div className="btb-badge-header">
          <svg
            className="btb-badge-brand-logo"
            viewBox="0 0 24 24"
            width="36"
            height="36">
            <circle cx="12" cy="12" r="11" fill="#FF492C" />
            <text
              x="12"
              y="16"
              textAnchor="middle"
              fill="#fff"
              fontSize="12"
              fontWeight="bold">
              G2
            </text>
          </svg>
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "verified-buyer-badge") {
    const verifiedTitle =
      bt ||
      (ownFigures
        ? __("Customer Reviews", "b-testimonials-block")
        : __("100% Verified Reviews", "b-testimonials-block"));
    const verifiedDesc =
      bd ||
      (ownFigures
        ? ""
        : __("All customer testimonials are authenticated & verified.", "b-testimonials-block"));

    return (
      <div className="btb-badge-card btb-verified-badge">
        <div className="btb-badge-header">
          <BlockIcon
            icon={getIcon(attributes, "badge")}
            size={36}
            className="btb-badge-brand-logo"
            renderFallback={(color, box) => (
              <svg
                className="btb-badge-brand-logo"
                viewBox="0 0 24 24"
                width={box}
                height={box}>
                <path
                  fill={color}
                  d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
                />
              </svg>
            )}
          />
          <div className="btb-badge-info">
            <h4 className="btb-badge-title">{verifiedTitle}</h4>
            {!!verifiedDesc && <p className="btb-badge-desc">{verifiedDesc}</p>}
          </div>
        </div>
      </div>
    );
  }

  if (layout === "review-badge-widget") {
    if (quotesEl) {
      return quotesEl;
    }

    return (
      <div className="btb-badge-card btb-review-widget">
        <div className="btb-badge-header">
          <BlockIcon
            icon={getIcon(attributes, "badge")}
            size={36}
            className="btb-badge-brand-logo"
            renderFallback={(color, box) => (
              <svg
                className="btb-badge-brand-logo"
                viewBox="0 0 24 24"
                width={box}
                height={box}>
                <path
                  fill={color}
                  d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                />
              </svg>
            )}
          />
          <div className="btb-badge-info">
            {badgeTitleEl()}
            <div className="btb-badge-rating">
              <span className="score">{badge.score}</span>
              {badgeStarsEl()}
              {!!badge.count && <span className="count">{badge.count}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "trust-badges") {
    const TRUST_LABELS = [
      bt || __("Secure & Verified", "b-testimonials-block"),
      bd || __("Money-Back Guarantee", "b-testimonials-block"),
      bs || __("5-Star Support", "b-testimonials-block"),
      bc || __("Trusted by 10K+ Users", "b-testimonials-block"),
    ];
    const trustItems = TRUST_BADGE_ART.map((art, index) => ({
      ...art,
      label: TRUST_LABELS[index],
    }));


    const gridVars = {
      "--cols-d": previewCols || 3,
      "--cols-t": tablet || 3,
      "--cols-m": mobile || 1,
      "--col-gap": columnGap || "16px",
      "--row-gap": rowGap || "16px",
    };


    const iconBox = attributes.badgeIconSize || 32;
    const iconTop = "top" === attributes.badgeIconPosition;

    const badgeItems = Array.isArray(attributes.items) ? attributes.items : [];
    const hasRepeater = badgeItems.some(
      (it) => it && (it.img?.url || it.title || it.subtitle),
    );

    if (hasRepeater) {
      return (
        <div className="btb-trust-badges bTrustBadges">
          <div className="badges-grid" style={gridVars}>
            {badgeItems.map((item, index) => {
              const slot = getTrustBadgeArt(index);

              return (
                <div
                  className={`badge-item${iconTop ? " is-icon-top" : ""}`}
                  key={index}>
                  {item?.img?.url ? (
                    <img
                      className="badge-icon"
                      src={item.img.url}
                      alt={item.img.alt || ""}
                    />
                  ) : (
                    <BlockIcon
                      icon={getIcon(attributes, `trust${index}`)}
                      size={iconBox}
                      lockSize
                      defaultColor={slot.color}
                      renderFallback={(color) => (
                        <svg
                          className="badge-icon"
                          viewBox="0 0 24 24"
                          width={iconBox}
                          height={iconBox}>
                          <path fill={color} d={slot.d} />
                        </svg>
                      )}
                    />
                  )}
                  <div className="badge-text">
                    {item?.title && (
                      <h4 className="badge-title">{item.title}</h4>
                    )}
                    {item?.subtitle && (
                      <p className="badge-subtitle">{item.subtitle}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="btb-trust-badges-grid" style={gridVars}>
        {trustItems.map((it) => (
          <div className="btb-trust-item" key={it.slot}>
            <BlockIcon
              icon={getIcon(attributes, it.slot)}
              size={iconBox}
              lockSize
              defaultColor={it.color}
              renderFallback={(color) => (
                <svg
                  className="badge-icon"
                  viewBox="0 0 24 24"
                  width={iconBox}
                  height={iconBox}>
                  <path fill={color} d={it.d} />
                </svg>
              )}
            />
            <span>{it.label}</span>
          </div>
        ))}
      </div>
    );
  }

  // ================================================================
  //  CATEGORY E: Interactive / Data Widgets (fully custom JSX)
  // ================================================================

  if (layout === "testimonial-form") {
    return <TestimonialForm attributes={attributes} isBackend={isBackend} />;
  }

  if (layout === "user-feedback-poll") {
    return (
      <FeedbackPoll
        attributes={attributes}
        isBackend={isBackend}
        bt={bt}
        bd={bd}
      />
    );
  }

  if (layout === "rating-summary") {
    const {
      rating,
      outOf = 5,
      count,
      countText = "",
      showCount = true,
      stacked = false,
    } = attributes;

    const useComputed =
      "cpt" === attributes.dataSource && computedStats.total > 0;

    const manualScore =
      undefined === rating || null === rating || "" === rating
        ? ""
        : `${rating}`;

    const displayScore =
      bs || (useComputed ? computedStats.avg : manualScore || "4.8");

    if (!isBackend && ownFigures && !parseFloat(displayScore)) {
      return null;
    }

    const manualCountText = countText
      ? countText.replace("{count}", Number(count || 0).toLocaleString())
      : "";

    const displayCountText =
      bc ||
      (useComputed
        ? /* translators: %d: number of reviews */
          sprintf(__("Based on %d reviews", "b-testimonials-block"), computedStats.total)
        : manualCountText || __("Based on 256 reviews", "b-testimonials-block"));


    const hasCount =
      !ownFigures ||
      useComputed ||
      !!bc ||
      (Number(count) > 0 && !(unrated && SAMPLE_COUNT === Number(count)));
    const starCount = Math.max(1, Math.min(10, Number(outOf) || 5));
    const scoreNum = parseFloat(displayScore) || 0;
    const fillPct = Math.max(0, Math.min(100, (scoreNum / starCount) * 100));
    const starRow = "★".repeat(starCount);

    const defaultPcts = { 5: 78, 4: 15, 3: 4, 2: 2, 1: 1 };

    // Same precedence as the score above, so the bars cannot disagree with it.
    const rows = [5, 4, 3, 2, 1].map((s) => {
      const starTotal = computedStats.counts[s];
      const pct = useComputed
        ? Math.round((starTotal / computedStats.total) * 100)
        : attributes[`star${s}Pct`] ?? (ownFigures ? 0 : defaultPcts[s]);
      return { star: s, pct, count: starTotal };
    });
    const showBars =
      !ownFigures || useComputed || rows.some((r) => r.pct > 0);

    return (
      <div className={`btb-rating-summary ${stacked ? "is-stacked" : ""}`}>
        <div className="btb-rs-left">
          <span className="btb-rs-big-number">{displayScore}</span>
          <div className="btb-rs-stars">
            <span className="btb-rs-stars-base">{starRow}</span>
            <span
              className="btb-rs-stars-fill"
              style={{ width: `${fillPct}%` }}>
              {starRow}
            </span>
          </div>
          {showCount && hasCount && (
            <span className="btb-rs-count">{displayCountText}</span>
          )}
        </div>
        {showBars && (
          <div className="btb-rs-bars">
            {rows.map((r) => (
              <div key={r.star} className="btb-rs-bar-row">
                <span className="btb-rs-bar-label">{r.star} ★</span>
                <div className="btb-rs-bar-track">
                  <div
                    className="btb-rs-bar-fill"
                    style={{ width: `${r.pct}%` }}></div>
                </div>
                <span className="btb-rs-bar-pct">{r.pct}%</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (layout === "star-rating-bars") {
    const stars = [5, 4, 3, 2, 1];
    // Real counts of saved testimonials are never mixed with sample ones.
    const realCounts = "cpt" === attributes.dataSource && computedStats.total > 0;
    const defaultCounts = ownFigures || realCounts
      ? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      : { 5: 184, 4: 46, 3: 15, 2: 7, 1: 3 };
    const countItems =
      !ownFigures || !stars.some((s) => attributes[`star${s}Count`]);

    const rows = stars.map((s) => {
      const overrideVal = attributes[`star${s}Count`];
      let count;
      if (overrideVal !== undefined && overrideVal !== "") {
        count = Number(overrideVal) || 0;
      } else if (countItems && computedStats.counts[s] > 0) {
        count = computedStats.counts[s];
      } else {
        count = defaultCounts[s];
      }
      return { star: s, count };
    });

    const totalCountSum = rows.reduce(
      (sum, r) => sum + (Number(r.count) || 0),
      0,
    );

    const rowsWithPct = rows.map((r) => {
      const rawPct =
        totalCountSum > 0 ? Math.round((r.count / totalCountSum) * 100) : 0;
      const pct = isNaN(rawPct) ? 0 : rawPct;
      return { ...r, pct };
    });

    return (
      <div className="btb-star-rating-bars">
        <h4 className="btb-srb-title">{bt || __("Rating Breakdown", "b-testimonials-block")}</h4>
        {rowsWithPct.map((r) => (
          <div key={r.star} className="btb-srb-row">
            <span className="btb-srb-label">
              {r.star} {r.star === 1 ? __("Star", "b-testimonials-block") : __("Stars", "b-testimonials-block")}
            </span>

            <div className="btb-srb-track" aria-hidden="true">
              <div
                className="btb-srb-fill"
                style={{ width: `${r.pct}%` }}></div>
            </div>
            <span className="btb-srb-count">
              {r.count} ({r.pct}%)
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (layout === "testimonial-stats") {
    const gridVars = {
      "--cols-d": previewCols || 3,
      "--cols-t": tablet || 3,
      "--cols-m": mobile || 1,
      "--col-gap": columnGap || "16px",
      "--row-gap": rowGap || "16px",
      "--accent": attributes.accentColor,
    };

    const statItems = (
      Array.isArray(attributes.items) ? attributes.items : []
    ).filter((it) => !ownFigures || "" !== it?.number);
    const hasRepeater = statItems.some(
      (it) =>
        it &&
        (it.number !== undefined ||
          it.label !== undefined ||
          it.suffix ||
          it.prefix),
    );

    if (hasRepeater) {
      return (
        <div
          className="btb-testimonial-stats bTestimonialStats"
          data-animate={attributes.animate ? "1" : "0"}>
          <div
            className={`stats-grid btb-ts-grid ${
              attributes.surfaceColor || attributes.borderColor
                ? "has-surface"
                : ""
            }`}
            style={gridVars}>
            {statItems.map((item, index) => {
              const raw = String(item?.number ?? "");
              const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;

              return (
                <div className="stat-item btb-ts-item" key={index}>
                  <div
                    className="stat-value btb-ts-value"
                    style={{ color: attributes.accentColor }}>
                    <span className="stat-prefix btb-ts-prefix">
                      {item?.prefix}
                    </span>
                    <span
                      className="stat-number btb-ts-number"
                      data-number={item?.number}
                      data-decimals={decimals}>
                      {Number(item?.number || 0).toLocaleString()}
                    </span>
                    <span className="stat-suffix btb-ts-suffix">
                      {item?.suffix}
                    </span>
                  </div>
                  <div className="stat-label btb-ts-label">{item?.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }


    const fiveStarCount = computedStats.counts[5];
    const calcAvg = computedStats.total > 0 ? computedStats.avg : "4.9";
    const calc5Star = computedStats.total > 0 ? `${fiveStarCount}` : "500+";

    const legacyStats = [
      [
        bs || (computedStats.total > 0 ? `${computedStats.total}+` : "10K+"),
        bt || __("Happy Customers", "b-testimonials-block"),
      ],
      [bc || "98%", bd || __("Satisfaction Rate", "b-testimonials-block")],
      [
        attributes.stat3Number || calcAvg,
        attributes.stat3Label || __("Average Rating", "b-testimonials-block"),
      ],
      [
        attributes.stat4Number || calc5Star,
        attributes.stat4Label || __("5-Star Reviews", "b-testimonials-block"),
      ],
    ];

    return (
      <div className="btb-stats-grid" style={gridVars}>
        {legacyStats.map(([num, label], index) => (
          <div className="btb-stat-card" key={index}>
            <span className="btb-stat-number">{num}</span>
            <span className="btb-stat-label">{label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (layout === "social-proof-toast") {
    return (
      <SocialProofToast
        items={items}
        bt={bt}
        bd={bd}
        isBackend={isBackend}
        activeIndex={activeIndex}
        toast={attributes?.toast}
        pauseInEditor={attributes?.pauseInEditor}
      />
    );
  }

  if (layout === "comparison-testimonial-table") {
    const title = bt || attributes.badgeTitle || __("Customer Comparison", "b-testimonials-block");
    const col1 = attributes.col1Header || __("Customer", "b-testimonials-block");
    const col2 = attributes.col2Header || __("Rating", "b-testimonials-block");
    const col3 = attributes.col3Header || __("Review", "b-testimonials-block");

    return (
      <div className="btb-comparison-table">
        <h4 className="btb-ct-title">{title}</h4>
        <table className="btb-ct-table">
          <thead>
            <tr>
              <th>{col1}</th>
              <th>{col2}</th>
              <th>{col3}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                <td className="btb-ct-name">{item.name || ""}</td>
                <td className="btb-ct-rating">
                  {"★".repeat(starCountOf(itemRating(item)))}
                </td>
                <td className="btb-ct-text">{itemsEls?.[i]?.reviewText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (layout === "faq-testimonial-accordion") {
    const { faqExclusive = false, faqFirstOpen = false } = attributes || {};
    const groupName = faqExclusive
      ? `btb-faq-${attributes?.cId || "group"}`
      : undefined;

    return (
      <div className="btb-faq-accordion">
        <h4 className="btb-faq-title">{bt || __("Frequently Asked Questions", "b-testimonials-block")}</h4>
        {items.map((item, i) => (
          <details
            key={i}
            className="btb-faq-item"
            name={groupName}
            open={faqFirstOpen && 0 === i ? true : undefined}>
            <summary className="btb-faq-question">
              {item.name ||
                /* translators: %d: question number */
                sprintf(__("Question %d", "b-testimonials-block"), i + 1)}
            </summary>
            <div className="btb-faq-answer">
              {itemsEls?.[i]?.reviewText}
              <span className="btb-faq-author">- {item.deg || __("Customer", "b-testimonials-block")}</span>
            </div>
          </details>
        ))}
      </div>
    );
  }

  // ================================================================
  //  CATEGORY C: Custom testimonial layouts (unique JSX + items)
  // ================================================================

  if (layout === "testimonials-avatar-list") {
    const activeIdx =
      isBackend && typeof activeIndex === "number"
        ? activeIndex
        : selectedAvatarIdx;
    const currentActiveIdx = activeIdx < items.length ? activeIdx : 0;
    const activeItem = items[currentActiveIdx] || items[0] || {};

    const handleAvatarClick = (idx) => {
      setSelectedAvatarIdx(idx);
      if (typeof setActiveIndex === "function") {
        setActiveIndex(idx);
      }
    };

    return (
      <div className="btb-avatar-list-wrapper">
        <div className="btb-avatar-row">
          {items.map((it, idx) => (
            <div
              key={idx}
              {...clickable(() => handleAvatarClick(idx), it.name || "")}
              aria-pressed={currentActiveIdx === idx ? "true" : "false"}
              className={`btb-avatar-thumb ${
                currentActiveIdx === idx ? "active" : ""
              }`}>
              <img
                src={
                  it.img?.url ||
                  DEFAULT_AVATAR
                }
                alt={it.name || ""}
              />
              {itemsEls?.[idx]?.img}
            </div>
          ))}
        </div>
        <div className="btb-avatar-detail">
          {isBackend && RichText ? (
            <>
              <RichText
                tagName="p"
                className="btb-avatar-review"
                value={activeItem.reviewText || ""}
                onChange={(val) => updateItem("reviewText", val)}
                placeholder={__("Enter review text", "b-testimonials-block")}
                inlineToolbar
              />
              <RichText
                tagName="h4"
                className="btb-avatar-name"
                value={activeItem.name || ""}
                onChange={(val) => updateItem("name", val)}
                placeholder={__("Enter name", "b-testimonials-block")}
                inlineToolbar
              />
              <RichText
                tagName="span"
                className="btb-avatar-deg"
                value={activeItem.deg || ""}
                onChange={(val) => updateItem("deg", val)}
                placeholder={__("Enter designation", "b-testimonials-block")}
                inlineToolbar
              />
            </>
          ) : (
            <>
              <p className="btb-avatar-review">
                &quot;{htmlTagsStrip(activeItem.reviewText)}&quot;
              </p>
              <h4 className="btb-avatar-name">{activeItem.name || ""}</h4>
              <span className="btb-avatar-deg">{activeItem.deg || ""}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (layout === "testimonials-timeline") {
    return (
      <div className="btb-timeline-layout">
        {items.map((item, index) => (
          <div key={index} className="btb-timeline-item">
            <div className="btb-timeline-dot"></div>
            <div className="btb-timeline-card">{themeSelect(item, index)}</div>
          </div>
        ))}
      </div>
    );
  }

  if (layout === "audio-testimonials") {
    return (
      <div
        className={`layoutSection btb-audio-layout ${theme} btb-columns-${previewCols} btb-columns-tablet-${tablet} btb-columns-mobile-${mobile}`}>
        {items.map((item, index) => (
          <div key={index} className="btb-audio-card">
            {/* Was a static play glyph beside ten fixed bars -- no <audio>
                element existed, so the card only looked like a player. */}
            <AudioPlayer
              src={item?.audio?.url || ""}
              playIcon={getIcon(attributes, "play")}
              isBackend={isBackend}
            />
            {themeSelect(item, index)}
          </div>
        ))}
      </div>
    );
  }

  if (layout === "video-testimonials") {
    const videoColCounts = {
      d: previewCols || 3,
      t: tablet || 2,
      m: mobile || 1,
    };
    const videoItemCount = items.length || 1;
    const videoEffCols = {
      d: Math.max(1, Math.min(videoItemCount, videoColCounts.d)),
      t: Math.max(1, Math.min(videoItemCount, videoColCounts.t)),
      m: Math.max(1, Math.min(videoItemCount, videoColCounts.m)),
    };

    const VIDEO_GRID_ALIGN_MARGIN = {
      left: { l: "0", r: "auto" },
      center: { l: "auto", r: "auto" },
      right: { l: "auto", r: "0" },
    };
    const videoGridAlign =
      VIDEO_GRID_ALIGN_MARGIN[attributes.blockAlign] ||
      VIDEO_GRID_ALIGN_MARGIN.left;

    const videoGridVars = {
      "--cols-d": videoEffCols.d,
      "--cols-t": videoEffCols.t,
      "--cols-m": videoEffCols.m,
      "--grid-width-d": `${(videoEffCols.d / videoColCounts.d) * 100}%`,
      "--grid-width-t": `${(videoEffCols.t / videoColCounts.t) * 100}%`,
      "--grid-width-m": `${(videoEffCols.m / videoColCounts.m) * 100}%`,
      "--grid-margin-left": videoGridAlign.l,
      "--grid-margin-right": videoGridAlign.r,
      "--col-gap": columnGap || "30px",
      "--row-gap": rowGap || "30px",
      "--accent": attributes.accentColor || "#0575e6",
    };

    return (
      <div className="btb-video-testimonials bVideoTestimonials">
        <div className="videos-grid" style={videoGridVars}>
          {items.map((item, index) => (
            <VideoCard
              key={index}
              item={item}
              playIcon={getIcon(attributes, "play")}
              accentColor={attributes.accentColor}
              autoplay={attributes.videoAutoplay}
              loop={attributes.videoLoop}
              muted={attributes.videoMuted}
              controls={attributes.videoControls}
              SandBox={SandBox}
            />
          ))}
        </div>
      </div>
    );
  }

  if (layout === "before-after") {
    return <BeforeAfterSlider attributes={attributes} />;
  }

  if (layout === "case-study-card") {
    const [challengeText, solutionText, resultText] = caseSampleTexts();
    // A new block never puts a sample challenge or result on the live page.
    const hideSamples = !isBackend && undefined !== attributes.sample;

    return (
      <div
        className={`btb-case-study-grid btb-columns-${previewCols} btb-columns-tablet-${tablet} btb-columns-mobile-${mobile}`}>
        {items.map((item, index) => {
          // A saved testimonial holds only the review, no challenge or result.
          const cptSections = "cpt" === attributes.dataSource && [
            { content: htmlTagsStrip(item.reviewText) },
          ];
          const allSections = cptSections || item.sections || [
            {
              title: item.challengeTitle ?? item.challengeLabel ?? __("Challenge", "b-testimonials-block"),
              content:
                item.challenge ??
                challengeText,
            },
            {
              title: item.solutionTitle ?? item.solutionLabel ?? __("Solution", "b-testimonials-block"),
              content:
                item.solution ??
                item.reviewText ??
                solutionText,
            },
            {
              title: item.resultTitle ?? item.resultLabel ?? __("Result", "b-testimonials-block"),
              content:
                item.result ??
                resultText,
            },
          ];
          const sections =
            hideSamples && !cptSections
              ? allSections.filter((sec) => !isSampleSection(sec))
              : allSections;

          return (
            <div key={index} className="btb-case-study">
              <div className="btb-cs-header">
                <div className="btb-cs-avatar-wrap">
                  <img
                    src={
                      item.img?.url ||
                      DEFAULT_AVATAR
                    }
                    alt={item.name}
                    className="btb-cs-avatar"
                  />
                  {itemsEls?.[index]?.img}
                </div>
                <div>
                  <h4 className="btb-cs-name">{item.name || "John Doe"}</h4>
                  <span className="btb-cs-deg">
                    {item.deg || ("cpt" === attributes.dataSource ? "" : "Developer")}
                  </span>
                </div>
              </div>
              <div className="btb-cs-body">
                {sections.map((sec, secIdx) => (
                  <div key={secIdx} className="btb-cs-section">
                    {sec.title && (
                      <span className="btb-cs-label">{sec.title}</span>
                    )}
                    {sec.content && <p>{sec.content}</p>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (layout === "client-logos") {
    const logoItems = items.length > 0 ? items : attributes.logos || [];
    return (
      <div className="btb-client-logos bClientLogos">
        <div
          className={`logos-grid ${
            attributes.grayscale ? "is-grayscale" : ""
          } ${
            attributes.trackColor || attributes.borderColor ? "has-surface" : ""
          }`}
          style={{
            "--cols-d": previewCols || 4,
            "--cols-t": tablet || 3,
            "--cols-m": mobile || 2,
            "--col-gap": columnGap || "30px",
            "--row-gap": rowGap || "30px",
            "--logo-h": `${attributes.logoHeight || 60}px`,
          }}>
          {logoItems.map((item, index) => {
            const imgEl = (
              <img
                src={
                  item.img?.url ||
                  DEFAULT_AVATAR
                }
                alt={item.name || item.img?.alt || ""}
              />
            );
            return (
              <div key={index} className="logo-item">
                {safeHttpUrl(item.link, ["mailto:"]) ? (
                  <a href={safeHttpUrl(item.link, ["mailto:"])} target="_blank" rel="noopener noreferrer">
                    {imgEl}
                  </a>
                ) : (
                  imgEl
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ================================================================
  //  CATEGORY B: Testimonial layouts with custom CSS wrappers
  //  (use themeSelect but wrapped in unique layout classes)
  // ================================================================

  if (layout === "testimonials-hero") {
    const heroItem = items[0] || {};
    const followers = items.slice(1);
    const gridCols = (value) =>
      Math.max(1, Math.min(Number(value) || 1, followers.length));

    return (
      <div className="btb-hero-layout">
        <div className="btb-hero-card">{themeSelect(heroItem, 0)}</div>
        {followers.length > 0 && (
          <div
            className={`btb-hero-grid btb-columns-${gridCols(
              previewCols,
            )} btb-columns-tablet-${gridCols(
              tablet,
            )} btb-columns-mobile-${gridCols(mobile)}`}>
            {followers.map((item, index) => themeSelect(item, index + 1))}
          </div>
        )}
      </div>
    );
  }

  if (layout === "testimonials-popup-modal") {
    return (
      <div className="btb-popup-modal-wrapper">
        <div
          className={`layoutSection btb-popup-modal-grid ${theme} btb-columns-${previewCols} btb-columns-tablet-${tablet} btb-columns-mobile-${mobile} ${
            isBackend ? "is-editing" : ""
          }`}>
          {items.map((item, index) => (
            <div
              key={index}
              className="btb-popup-modal-card-trigger"
              {...clickable(() => setActiveModalItem(item), item?.name || "")}
              style={{ cursor: "pointer" }}>
              {themeSelect(item, index)}
            </div>
          ))}
        </div>
        {activeModalItem && (
          <div
            className="btb-modal-overlay"
            role="presentation"
            onClick={(e) =>
              e.target === e.currentTarget && setActiveModalItem(null)
            }>
            <div
              className="btb-modal-content-box"
              ref={modalRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={
                activeModalItem?.name ||
                __("Testimonial", "b-testimonials-block")
              }>
              <button
                type="button"
                className="btb-modal-close"
                aria-label={__("Close", "b-testimonials-block")}
                onClick={() => setActiveModalItem(null)}>
                <span aria-hidden="true">×</span>
              </button>
              <div className="btb-modal-head">
                <img
                  className="btb-modal-avatar"
                  src={
                    activeModalItem.img?.url ||
                    DEFAULT_AVATAR
                  }
                  alt={activeModalItem.name || ""}
                />
                <div className="btb-modal-meta">
                  <h3 className="btb-modal-name">
                    {activeModalItem.name || "John Doe"}
                  </h3>
                  <span className="btb-modal-deg">
                    {activeModalItem.deg || ""}
                  </span>
                  {!!itemRating(activeModalItem) && (
                    <div
                      className="btb-modal-rating"
                      role="img"
                      aria-label={sprintf(
                        /* translators: %s: rating out of five */
                        __("Rated %s out of 5", "b-testimonials-block"),
                        String(itemRating(activeModalItem)),
                      )}>
                      <span aria-hidden="true">
                        {"★".repeat(starCountOf(itemRating(activeModalItem)))}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <p className="btb-modal-review">
                &quot;{htmlTagsStrip(activeModalItem.reviewText)}&quot;
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (layout === "testimonials-floating-bubble") {
    return (
      <div className="btb-floating-bubble-layout">
        {items.map((item, index) => (
          <div
            key={index}
            className="btb-bubble-item"
            style={{ animationDelay: `${index * 0.3}s` }}>
            <div className="btb-bubble-avatar">
              <img
                src={
                  item.img?.url ||
                  DEFAULT_AVATAR
                }
                alt={item.name}
              />
              {itemsEls?.[index]?.img}
            </div>
            <div className="btb-bubble-content">
              {itemsEls?.[index]?.reviewText}
              <span className="btb-bubble-name">{item.name}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (layout === "testimonials-card-stack") {
    const totalItems = items.length;
    const currentIdx =
      typeof setActiveIndex === "function" ? activeIndex || 0 : cardStackIdx;
    const activeIdx =
      totalItems > 0
        ? ((currentIdx % totalItems) + totalItems) % totalItems
        : 0;

    const updateStackActive = (newIdx) => {
      setCardStackIdx(newIdx);
      if (typeof setActiveIndex === "function") {
        setActiveIndex(newIdx);
      }
    };

    const nextCard = (e) => {
      if (e) e.preventDefault();
      if (totalItems > 1) {
        updateStackActive((activeIdx + 1) % totalItems);
      }
    };

    const prevCard = (e) => {
      if (e) e.preventDefault();
      if (totalItems > 1) {
        updateStackActive((activeIdx - 1 + totalItems) % totalItems);
      }
    };

    return (
      <div
        className={`btb-card-stack-wrapper ${isBackend ? "is-editing" : ""}`}
        {...(stackAutoPlay && !isBackend
          ? {
              onMouseEnter: () => setStackHovered(true),
              onMouseLeave: () => setStackHovered(false),
            }
          : {})}>
        <div
          className="btb-card-stack-layout"
          data-active-index={activeIdx}
          data-total-items={totalItems}>
          {items.map((item, index) => {
            const pos =
              totalItems > 0
                ? (index - activeIdx + totalItems) % totalItems
                : 0;
            const isTop = pos === 0;
            const stateClass = isTop
              ? "is-top"
              : pos <= 2
              ? `is-behind-${pos}`
              : "is-hidden";

            return (
              <div
                key={index}
                className={`btb-stacked-card ${stateClass}`}
                data-index={index}
                data-stack-pos={pos}
                style={{
                  zIndex: isTop ? 10 : 10 - pos,
                }}
                {...editorClickable(isBackend, () => updateStackActive(index))}>
                {themeSelect(item, index)}
              </div>
            );
          })}
        </div>

        {totalItems > 1 && (
          <div className="btb-stack-controls">
            <button
              type="button"
              className="btb-stack-btn btb-stack-prev"
              onClick={prevCard}
              aria-label={__("Previous card", "b-testimonials-block")}>
              ‹
            </button>
            <div className="btb-stack-dots">
              {items.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`btb-stack-dot ${
                    idx === activeIdx ? "is-active" : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    updateStackActive(idx);
                  }}
                  aria-current={idx === activeIdx ? "true" : undefined}
                  aria-label={sprintf(
                    /* translators: 1: card number, 2: total cards */
                    __("Go to card %1$s of %2$s", "b-testimonials-block"),
                    String(idx + 1),
                    String(items.length),
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              className="btb-stack-btn btb-stack-next"
              onClick={nextCard}
              aria-label={__("Next card", "b-testimonials-block")}>
              ›
            </button>
          </div>
        )}
      </div>
    );
  }

  // ================================================================
  //  CATEGORY A: Standard layouts (existing switch logic, fixed)
  // ================================================================
  const identityClasses =
    ARRANGEMENTS.includes(layout) && arrangement !== layout
      ? []
      : [`${layout}-layout`, `btb-${layout}-layout`];

  const sectionClasses = [
    "layoutSection",
    ...identityClasses,
    ...(identityClasses.includes(`${arrangement}-layout`)
      ? []
      : [`${arrangement}-layout`]),
    theme,
    `btb-columns-${previewCols}`,
    `btb-columns-tablet-${tablet}`,
    `btb-columns-mobile-${mobile}`,
    isBackend ? "is-editing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={sectionClasses}>
      {(() => {
        switch (arrangement) {
          case "masonry": {
            const masonryItems = items.map((item, index) =>
              themeSelect(item, index),
            );
            // Columns share the row, also when there are fewer cards than
            // columns. The library's own width breaks on a two value gutter.
            const masonryColumn = { flex: 1, width: 0 };
            // The library never stops rendering when a count is not a number.
            const masonryCols = (value, rest) =>
              Math.min(Math.max(parseInt(value, 10) || rest, 1), 12);
            if (isBackend) {
              return (
                <Masonry
                  columnsCount={masonryCols(previewCols, 3)}
                  gutter={`${rowGap} ${columnGap}`}
                  itemStyle={masonryColumn}>
                  {masonryItems}
                </Masonry>
              );
            }

            return (
              <ResponsiveMasonry
                columnsCountBreakPoints={{
                  0: masonryCols(mobile, 1),
                  641: masonryCols(tablet, 2),
                  1025: masonryCols(desktop, 3),
                }}>
                <Masonry
                  columnsCount={masonryCols(desktop, 3)}
                  gutter={`${rowGap} ${columnGap}`}
                  itemStyle={masonryColumn}>
                  {masonryItems}
                </Masonry>
              </ResponsiveMasonry>
            );
          }
          case "slider":
          case "slider-3d":
          case "coverflow":
            return (
              <Suspense fallback={null}>
                <Slider
                  attributes={attributes}
                  itemsEls={itemsEls}
                  itemProps={itemProps}
                  isBackend={isBackend}
                  previewCols={previewCols}
                  previewDevice={previewDevice}
                  arrangement={arrangement}
                />
              </Suspense>
            );
          case "marquee":
            return (
              <Marquee
                items={items}
                themeSelect={themeSelect}
                columnGap={columnGap}
                marquee={attributes?.marquee}
                isBackend={isBackend}
                pauseInEditor={attributes?.pauseInEditor}
              />
            );
          default:
            return items.map((item, index) => themeSelect(item, index));
        }
      })()}
    </div>
  );
};

export default Layout;
