import { lazy, Suspense, useState, useEffect, useRef } from "react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
// Swiper's styles stay in the main bundle: a lazy chunk's CSS would be added
// to the admin page, not to the editor iframe.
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
// The Layout component below also receives `__` as a prop (for the editor-only
// strings that need the canvas's own i18n instance). That prop is not passed on
// the front end, so Layout falls back to this module-level import.
import { __ as wpI18n } from "@wordpress/i18n";

import { clickable, editorClickable } from "../../../utils/a11y";
import { safeHttpUrl } from "../../../utils/functions";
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

/**
 * The Feedback & NPS Poll scale, shared by the editor and the front end.
 *
 * On a published page the block's view script owns this interaction: it binds a
 * delegated click, writes `.is-selected` onto the button it was given and posts
 * the vote to the REST route. That script is registered as `viewScript`, so it
 * never loads in the editor -- which left every number completely dead there.
 * Clicking one did nothing, and the selected state could not be seen at all
 * while styling it.
 *
 * So the editor gets local state and the front end deliberately gets none. If
 * React owned `.is-selected` on the page, its next render would wipe whatever
 * the view script had just written; and nothing in the editor may post a real
 * vote, which is why the click here only ever sets state.
 *
 * It lives in its own component because Layout returns early for each layout,
 * and a hook cannot be called inside one of those branches.
 */
const FeedbackPoll = ({ attributes = {}, isBackend, bt, bd }) => {
  const [picked, setPicked] = useState(null);

  const minVal =
    attributes.minScore !== undefined ? Number(attributes.minScore) : 0;
  const maxVal =
    attributes.maxScore !== undefined ? Number(attributes.maxScore) : 10;
  const lowLbl =
    attributes.lowLabel !== undefined ? attributes.lowLabel : "Not likely";
  const highLbl =
    attributes.highLabel !== undefined ? attributes.highLabel : "Very likely";

  const pollNumbers = [];
  for (let i = minVal; i <= maxVal; i++) {
    pollNumbers.push(i);
  }

  const previewing = isBackend && picked !== null;

  return (
    // Endpoint and REST nonce come from render.php; the view script reads them
    // off this element rather than guessing the REST root.
    <div
      className="btb-poll-wrapper"
      data-endpoint={attributes.pollEndpoint || ""}
      data-rest-nonce={attributes.pollRestNonce || ""}>
      <h4 className="btb-poll-title">
        {bt || "How likely are you to recommend us?"}
      </h4>
      <p className="btb-poll-desc">{bd || "Net Promoter Score Survey"}</p>
      <div className="btb-poll-scale">
        {lowLbl && <span className="btb-poll-label-low">{lowLbl}</span>}
        {/* A bare "7" tells a screen reader nothing about what it is out of,
            and the selected button was distinguished only by colour. The row is
            grouped so the question is read before the options. */}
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
          ? "Preview only: votes are recorded on the published page."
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

  /*
   * The rotation runs in the editor too.
   *
   * It used to stop dead on `isBackend`, so the one thing this block is -- a
   * notification that cycles -- could only be seen by previewing the page. The
   * slider and the marquee both animate in the editor and both offer "Pause
   * while editing" for when they get in the way; this now follows that
   * convention rather than being the one animated layout that never moves.
   */
  const isPaused = isBackend && pauseInEditor;

  /*
   * Picking a card in the sidebar jumps the preview to it.
   *
   * Without this the author would select card 3, watch the rotation carry on
   * from wherever it was, and be styling something they cannot see. Syncing on
   * `activeIndex` keeps the selection meaningful while the cycle continues from
   * that card.
   */
  useEffect(() => {
    if (isBackend && activeIndex < items.length) {
      setCurrentIndex(activeIndex);
    }
  }, [isBackend, activeIndex, items.length]);

  // How fast the notifications cycle, and whether hovering holds one still.
  //
  // The rotation was a bare 4000 in this effect -- the one setting a "live
  // social proof notification" is really made of, with nothing in the sidebar to
  // change it. Stored in seconds, because that is how an author thinks about it.
  const { speed = 4, pauseOnHover = false } = toast || {};
  const delay = Math.max(1, Number(speed) || 4) * 1000;

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    // Hovering pauses by tearing the timer down and rebuilding it on leave,
    // rather than by tracking elapsed time: a notification the reader has
    // stopped on should stay up as long as they are on it, then start its full
    // interval again, not finish the remainder of an interval they interrupted.
    if (pauseOnHover && isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, delay);
    return () => clearInterval(interval);
  }, [isPaused, items.length, delay, pauseOnHover, isHovered]);

  // Paused in the editor, the card being edited is the one to show; otherwise
  // the cycle decides, in the editor as on the page.
  const activeItemIndex = isPaused
    ? activeIndex < items.length
      ? activeIndex
      : 0
    : currentIndex < items.length
    ? currentIndex
    : 0;
  const currentItem = items[activeItemIndex] || {};

  return (
    /* The card swaps itself out on a timer. Without a live region a screen
       reader never learns that anything arrived; with "polite" it is read out
       between sentences instead of interrupting, and aria-atomic makes it read
       the whole card rather than the one word that changed. */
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
            {currentItem.reviewText ||
              bt ||
              "Someone just left a 5-star review!"}
          </p>
          <span className="btb-toast-meta">
            {currentItem.name || "John Doe"}, {bd || "Just now"}
          </span>
        </div>
      </div>
    </div>
  );
};

const TRUSTBOX_LOADER =
  "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";

/**
 * A platform's own official embed snippet (G2 Badge, Trustpilot TrustBox),
 * pasted once under Testimonials → Review Sources instead of the score being
 * drawn as our own markup. Its own component for the same reason FeedbackPoll
 * above is one: Layout returns early per layout, and a hook cannot live
 * inside one of those branches.
 *
 * `dangerouslySetInnerHTML` never executes a `<script>` tag it inserts --
 * only a tag parsed in with the rest of the document runs -- which would
 * leave a TrustBox's loader script sitting inert. Each script node found
 * after mount is cloned into a fresh one and swapped in, which the browser
 * does execute.
 *
 * Front end only -- `isBackend` is true inside the block editor (see Edit.js)
 * and false for the hydrated front-end mount (see shared/view.js), the same
 * meaning it has everywhere else in this file. The editor shows a plain note
 * instead of the live snippet, so opening a post never re-loads a widget
 * vendor's own bootstrap script on every keystroke.
 */
const EmbedWidget = ({ html, isBackend }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (isBackend || !ref.current) {
      return;
    }

    ref.current.querySelectorAll("script").forEach((old) => {
      const fresh = document.createElement("script");

      Array.from(old.attributes).forEach((attr) =>
        fresh.setAttribute(attr.name, attr.value),
      );
      fresh.text = old.text;

      old.replaceWith(fresh);
    });

    // Trustpilot gives its loader script as a separate "add to <head>" step,
    // so a pasted TrustBox is often only the widget div. Load it when missing.
    const boxes = ref.current.querySelectorAll(".trustpilot-widget");

    if (!boxes.length) {
      return;
    }

    if (window.Trustpilot) {
      boxes.forEach((box) => window.Trustpilot.loadFromElement(box, true));
    } else if (!document.querySelector('script[src*="tp.widget.bootstrap"]')) {
      const loader = document.createElement("script");

      loader.src = TRUSTBOX_LOADER;
      loader.async = true;
      document.body.appendChild(loader);
    }
  }, [html, isBackend]);

  if (isBackend) {
    return (
      <div className="btb-embed-widget btb-embed-widget-preview">
        <p>
          {__(
            "Official embed widget: shown on the published page.",
            "b-testimonials-block",
          )}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="btb-embed-widget"
      // eslint-disable-next-line react/no-danger -- the whole point of this
      // mode: a platform's own widget markup, admin-pasted under Review
      // Sources and sanitised there, not built from our own JSX.
      dangerouslySetInnerHTML={{ __html: html }}
    />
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

  // The column count to render at the "base" size.
  //
  // On the front end that is always the desktop value, with the media queries
  // taking over at narrower widths. In the editor it has to follow the device
  // buttons directly, because those only produce a real viewport when the
  // canvas is iframed -- and WordPress iframes it only when every registered
  // block is apiVersion 3. A single v2 block from any other active plugin
  // disables iframing for the whole editor, and then @media keeps measuring the
  // browser window, so the tablet and mobile rules never fire no matter which
  // device is selected. Resolving the count here works either way: when the
  // canvas *is* iframed the media queries agree with this value.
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
  // Which Review quotes cards currently show their full text, keyed by
  // review id. Its own state rather than the items pipeline's ExpandButton /
  // elements.expandBtn: quote cards are not `items` and are never saved into
  // post content, so there is nothing there to hook into.
  const [expandedQuoteIds, setExpandedQuoteIds] = useState({});
  // Facebook photo links expire, so a photo that fails falls back to the initial.
  const [brokenAvatarIds, setBrokenAvatarIds] = useState({});

  // Keyboard handling for the Popup Modal layout.
  //
  // Opening the modal used to leave the keyboard behind it: focus stayed on the
  // page underneath, Escape did nothing, and Tab walked through the article
  // rather than the dialog -- so a reader who opened one had no way out short of
  // reloading. Three things fix that, and all three are required: move focus in,
  // keep it in, put it back.
  //
  // Declared at the top level, like the deck autoplay above, because the popup
  // branch is behind an early return and a hook cannot be.
  const modalRef = useRef(null);
  const modalOpenerRef = useRef(null);

  useEffect(() => {
    if (!activeModalItem) {
      return undefined;
    }

    // Whatever had focus when the modal opened, so it can be given back.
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
        // Nothing to move between; keep focus on the dialog itself rather
        // than letting Tab escape to the page behind.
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

  // The Stacked Review Cards deck advancing on its own.
  //
  // It is driven from here rather than from the block's `view.js`, which is where
  // a DOM-side autoplay would naturally have gone. That script never runs: it
  // hooks DOMContentLoaded and queries `.btb-card-stack-wrapper`, but
  // `shared/view.js` mounts React on the same event, so the wrapper does not
  // exist yet when it looks -- measured, the deck's `is-top` classes and its
  // next/prev buttons all come from React below, and an autoplay added to that
  // script sat dead. (Its drag-to-swipe is dead for the same reason; see the
  // note in that file.)
  //
  // Declared at the top level of the component because the card-stack branch is
  // an early return further down, and a hook cannot live behind one. The guard
  // is inside the effect instead, so every other layout runs it and exits.
  const stackAutoPlay = !!attributes?.stackAutoPlay;
  const stackDelay =
    Math.max(1, Number(attributes?.stackAutoPlayDelay) || 5) * 1000;
  const stackCount = items.length;

  useEffect(() => {
    if ("testimonials-card-stack" !== layout) return;
    // Not in the editor: the deck should hold still while it is being styled,
    // the same way the marquee's Pause while editing works.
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
    const total = Array.isArray(items) ? items.length : 0;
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
    items.forEach((it) => {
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
      countText: `Based on ${total} reviews`,
      counts,
    };
  })();

  /*
   * The six badges' title, score and count, resolved once.
   *
   * Each branch below used to work these out for itself, and all six did it the
   * same way with different literals -- so the rule "prefer what the platform
   * publishes over what somebody typed over the local average" had to be written
   * six times to hold. It is written once, in resolveBadge(); see
   * src/shared/utils/reviewSources.js for the precedence and why the live values
   * arrive as unregistered attributes.
   */
  const badge = isReviewBadge(layout)
    ? resolveBadge(layout, attributes, computedStats)
    : null;

  /**
   * The badge heading, linked to the platform profile when there is one.
   *
   * Only on a published page and only for a live score: the URL is the
   * platform's own profile, so the link is what turns "4.9 on Google" into
   * something a visitor can go and check. In the editor it stays a plain
   * heading -- a target="_blank" inside the canvas is a trap for someone trying
   * to select the block.
   */
  const badgeTitleEl = () => {
    const heading = <h4 className="btb-badge-title">{badge.title}</h4>;

    if (isBackend && badge.isDemo && badge.thirdParty) {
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
    const filled = Math.round(badge?.ratingValue ?? 5);

    return (
      <span className="stars">
        {"★".repeat(filled)}
        {"☆".repeat(Math.max(0, 5 - filled))}
      </span>
    );
  };

  /**
   * The "Review quotes" display mode's cards, shared by every badge layout
   * that can show it: every platform badge and the generic
   * review-badge-widget. Live quotes need a platform in PLATFORMS_WITH_QUOTES;
   * Manual Quotes work on any of them.
   *
   * @param {Array} quotes Resolved reviews from resolveQuotes().
   * @return {JSX.Element}
   */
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

          // Google gives no page for the individual review, only for the
          // person who wrote it -- which does list it. Linked on the front
          // end only: a target="_blank" inside the editor canvas is a trap
          // for someone trying to select the block, same reasoning as
          // badgeTitleEl()'s link above.
          const canLinkAuthor = !isBackend && !!review.authorUrl;

          // Left uncapped, one long review stretches every card in its grid
          // row to match it (CSS Grid's default stretch), leaving the short
          // ones mostly blank space. Cut to quoteTextLength with a Read more
          // toggle instead, same idea as the items pipeline's Excerpt &
          // Expand, but tracked in this component's own state -- these cards
          // are not `items` and nothing about them is ever saved.
          const text = review.text || "";
          const limit = Math.max(1, Number(attributes.quoteTextLength) || 150);
          const isExpanded = !!expandedQuoteIds[review.id];
          const isLong = text.length > limit;
          const shownText =
            isLong && !isExpanded ? `${text.slice(0, limit).trim()}...` : text;

          return (
            <div className="btb-quote-card" key={review.id}>
              {/* Everything Card Height's fixed-height clipping can land on
                  without also taking the Read more toggle down with it -- see
                  the rule Style.js emits for `.btb-quote-clip` and the
                  comment above this class in frontend.scss. `is-expanded`
                  lifts that height cap once there is more text to show. */}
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
                {/* Facebook's own Page no longer shows stars at all -- a
                    recommendation is yes/no, nothing in between -- so a
                    review carrying `recommendationType` (see
                    parse_facebook_reviews()) says exactly that instead of a
                    star count Facebook never gave it. Everything else
                    (Google, manual quotes) still has a real 1-5 number, so
                    it keeps the star row below. */}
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
                      {"★".repeat(Math.round(review.rating))}
                      {"☆".repeat(Math.max(0, 5 - Math.round(review.rating)))}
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

      {/* Same toggle and gating as badgeTitleEl()'s link: front end only, and
          only once there is a live profile URL to send someone to. Quote
          cards have no single heading to attach the link to the way the
          badge's title does, so it gets its own line instead. */}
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

  // Shared by every layout that can show quotes: falls through to that
  // layout's own badge markup below when there is nothing to quote yet --
  // an unconnected platform, one whose API doesn't hand over review text, or
  // a curated pick that no longer matches the latest fetch.
  const quotesEl = (() => {
    if ("quotes" !== attributes.displayMode) {
      return null;
    }

    const quotes = resolveQuotes(attributes);

    return quotes.length ? quoteCardsEl(quotes) : null;
  })();

  // Same shape as quotesEl just above: falls through to the layout's own
  // badge markup when there is nothing pasted yet. `liveEmbedCode` is only
  // ever injected for a platform that supports this mode (see
  // bpbtb_apply_live_review_data() and withLiveReview()), so no platform
  // check is needed here either.
  const embedEl =
    "embed" === attributes.displayMode && attributes.liveEmbedCode ? (
      <EmbedWidget html={attributes.liveEmbedCode} isBackend={isBackend} />
    ) : null;

  // A brand badge with only sample figures would show visitors a rating that
  // company never gave, so it renders nothing on the live page.
  if (!isBackend && badge?.isDemo && badge.thirdParty && !quotesEl && !embedEl) {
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

    if (embedEl) {
      return embedEl;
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

    if (embedEl) {
      return embedEl;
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
            <h4 className="btb-badge-title">{bt || "100% Verified Reviews"}</h4>
            <p className="btb-badge-desc">
              {bd || "All customer testimonials are authenticated & verified."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "review-badge-widget") {
    if (quotesEl) {
      return quotesEl;
    }

    if (embedEl) {
      return embedEl;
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
    // Artwork from the shared list, so the editor preview draws the same badge
    // this does; only the labels below belong to this branch, since they are
    // read from the generic badge fields and used by the fallback alone.
    const TRUST_LABELS = [
      bt || "Secure & Verified",
      bd || "Money-Back Guarantee",
      bs || "5-Star Support",
      bc || "Trusted by 10K+ Users",
    ];
    const trustItems = TRUST_BADGE_ART.map((art, index) => ({
      ...art,
      label: TRUST_LABELS[index],
    }));

    // The Columns and Gap controls only reached this block's editor preview --
    // the front end grid was a fixed repeat(4, 1fr). Same custom properties the
    // video layout uses, so both honour the inspector.
    const gridVars = {
      "--cols-d": previewCols || 3,
      "--cols-t": tablet || 3,
      "--cols-m": mobile || 1,
      "--col-gap": columnGap || "16px",
      "--row-gap": rowGap || "16px",
    };

    // The block's editor is a repeater of badges -- icon image, title, subtitle
    // -- and none of it reached the page: this branch rendered four fixed
    // badges built out of the generic badge fields, so adding or editing a badge
    // moved the editor preview only. Where the repeater has content it now
    // drives the page, with the Icons panel supplying the artwork for any badge
    // whose image is empty.
    // Icon size reaches a picked icon through BlockIcon's `size` prop rather
    // than CSS -- BlockIcon writes width and height inline, which no selector
    // outranks. `lockSize` on both calls below is what makes this the one that
    // lands: the slot's own size normally wins, and this block's Icons panel
    // offers none, so an old saved value would override a control it can no
    // longer be cleared from.
    const iconBox = attributes.badgeIconSize || 32;
    const iconTop = "top" === attributes.badgeIconPosition;

    const badgeItems = Array.isArray(attributes.items) ? attributes.items : [];
    const hasRepeater = badgeItems.some(
      (it) => it && (it.img?.url || it.title || it.subtitle),
    );

    if (hasRepeater) {
      return (
        <div className="bTrustBadges">
          <div className="badges-grid" style={gridVars}>
            {badgeItems.map((item, index) => {
              // Four drawings, no limit on badges: a fifth repeats the
              // first, which is what the helper does.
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
                    /* `trust${index}` rather than the art's own slot: the
                       drawings repeat past the fourth badge but the icon slots
                       do not -- the Icon panel names one per badge. */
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
            {/* The four-badge fallback, shown until a badge is added. It kept
                its own hardcoded 32px, so Icon Size moved the repeater's icons
                and did nothing at all here. */}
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
    // The Rating panel's own fields -- Rating, Out of, Show review count and
    // Count text -- reached the editor preview only: the score fell back to a
    // hard-coded 4.8 and the count line to "Based on 256 reviews", and there was
    // no way at all to turn the count off. Only Star color made it through,
    // through its palette alias.
    const {
      rating,
      outOf = 5,
      count,
      countText = "",
      showCount = true,
      stacked = false,
    } = attributes;

    // Which of the two wins is decided by the data source, not by whether any
    // testimonials happen to exist. `items` ships with three demo reviews, so
    // "calculate when there are items" meant the Rating panel could never win --
    // the block would have kept ignoring it. Choosing the testimonials source is
    // the request to be calculated; anything else means the panel's own figures.
    const useComputed =
      "cpt" === attributes.dataSource && computedStats.total > 0;

    const manualScore =
      undefined === rating || null === rating || "" === rating
        ? ""
        : `${rating}`;

    const displayScore =
      bs || (useComputed ? computedStats.avg : manualScore || "4.8");

    const manualCountText = countText
      ? countText.replace("{count}", Number(count || 0).toLocaleString())
      : "";

    const displayCountText =
      bc ||
      (useComputed
        ? `Based on ${computedStats.total} reviews`
        : manualCountText || "Based on 256 reviews");

    // Out of is not always 5, so the star row is drawn rather than a literal
    // run of five glyphs, with the filled overlay clipped to the score.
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
        : attributes[`star${s}Pct`] ?? defaultPcts[s];
      return { star: s, pct, count: starTotal };
    });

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
          {showCount && (
            <span className="btb-rs-count">{displayCountText}</span>
          )}
        </div>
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
      </div>
    );
  }

  if (layout === "star-rating-bars") {
    const defaultCounts = { 5: 184, 4: 46, 3: 15, 2: 7, 1: 3 };

    const rows = [5, 4, 3, 2, 1].map((s) => {
      const overrideVal = attributes[`star${s}Count`];
      let count;
      if (overrideVal !== undefined && overrideVal !== "") {
        count = Number(overrideVal) || 0;
      } else if (computedStats.total > 0 && computedStats.counts[s] > 0) {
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
        <h4 className="btb-srb-title">{bt || "Rating Breakdown"}</h4>
        {rowsWithPct.map((r) => (
          <div key={r.star} className="btb-srb-row">
            <span className="btb-srb-label">
              {r.star} {r.star === 1 ? "Star" : "Stars"}
            </span>
            {/* Decoration: the count and percentage sit next to it in text,
                so announcing the bar as well would say everything twice. */}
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

    // The block's editor is a repeater -- number, prefix, suffix, label per
    // stat -- and its view script animates `.stat-number[data-number]` inside
    // `.bTestimonialStats[data-animate="1"]`. Neither reached the page: this
    // branch used to render four fixed cards out of the generic badge fields,
    // so adding, removing or editing a stat changed only the editor, and Animate
    // count never ran. Rendering the repeater fixes all of it at once.
    const statItems = Array.isArray(attributes.items) ? attributes.items : [];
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
          className="bTestimonialStats"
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
                    {/* The literal stays in the markup so the number is still
                        right with JavaScript off; the view script only takes
                        over to count up to it. */}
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

    // Fallback for blocks saved before the repeater existed, which described
    // their stats through the generic badge fields.
    const fiveStarCount = computedStats.counts[5];
    const calcAvg = computedStats.total > 0 ? computedStats.avg : "4.9";
    const calc5Star = computedStats.total > 0 ? `${fiveStarCount}` : "500+";

    const legacyStats = [
      [
        bs || (computedStats.total > 0 ? `${computedStats.total}+` : "10K+"),
        bt || "Happy Customers",
      ],
      [bc || "98%", bd || "Satisfaction Rate"],
      [
        attributes.stat3Number || calcAvg,
        attributes.stat3Label || "Average Rating",
      ],
      [
        attributes.stat4Number || calc5Star,
        attributes.stat4Label || "5-Star Reviews",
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
    const title = bt || attributes.badgeTitle || "Customer Comparison";
    const col1 = attributes.col1Header || "Customer";
    const col2 = attributes.col2Header || "Rating";
    const col3 = attributes.col3Header || "Review";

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
                  {"★".repeat(item.rating || 5)}
                </td>
                {/* Routed through itemsEls so the excerpt length and the
                    Expand/Less button apply here too, and so the cell is
                    editable in place. */}
                <td className="btb-ct-text">{itemsEls?.[i]?.reviewText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (layout === "faq-testimonial-accordion") {
    // The two settings every accordion has, and this one had neither: rows could
    // all be open at once and none opened on load.
    //
    // "One at a time" is the native `name` attribute on `<details>`, not a click
    // handler -- browsers make a named group exclusive themselves, so it keeps
    // working with JavaScript off and needs no state here. The name is scoped to
    // the block's own clientId, or two accordions on one page would close each
    // other's rows.
    const { faqExclusive = false, faqFirstOpen = false } = attributes || {};
    const groupName = faqExclusive
      ? `btb-faq-${attributes?.cId || "group"}`
      : undefined;

    return (
      <div className="btb-faq-accordion">
        <h4 className="btb-faq-title">{bt || "Frequently Asked Questions"}</h4>
        {items.map((item, i) => (
          <details
            key={i}
            className="btb-faq-item"
            name={groupName}
            // `defaultOpen` is not a thing on <details>; `open` is, and React
            // treats it as a controlled-ish prop. Only the first row takes it,
            // and only as the initial state -- the reader can still close it.
            open={faqFirstOpen && 0 === i ? true : undefined}>
            <summary className="btb-faq-question">
              {item.name || `Question ${i + 1}`}
            </summary>
            <div className="btb-faq-answer">
              {itemsEls?.[i]?.reviewText}
              <span className="btb-faq-author">- {item.deg || "Customer"}</span>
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
              {/* Same hover-to-upload overlay the themed cards get. This
                  layout draws its own avatar markup, so it has to opt in. */}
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
                &quot;{activeItem.reviewText || ""}&quot;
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
    // `grid-template-columns: repeat(N, 1fr)` always fills the grid's own box,
    // whatever N is -- so fewer videos than columns left the extra tracks
    // empty rather than absent, and the grid's own width still spanned all N
    // of them. Block Width narrowed and Alignment shifted that whole box
    // correctly, but the populated card sat wherever the grid placed it (the
    // first track, flush left) and never moved with it: measured, blockAlign
    // "right" on a single video in a 3-column grid put 50px between the box
    // and the page's right edge, and 437px between the card and that same
    // edge, so the box had moved but the card had not.
    //
    // Capping the effective column count at the item count -- desktop,
    // tablet and mobile can each run out at a different count -- shrinks the
    // grid's own box to only the tracks something is actually in, without
    // touching how wide any one card renders: 2 items in a 3-column desktop
    // grid still get 1/3 of the full width each, just inside a box that is
    // now 2/3 as wide instead of 3/3 with an invisible empty third. That
    // narrower box is then free to carry the block's own alignment, so a
    // partially-filled grid follows Left/Center/Right the same as the block
    // around it. A full grid keeps its box at 100% either way, so this is a
    // no-op whenever there are at least as many videos as columns -- which is
    // every grid that was already working correctly.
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
    // The same three options the block's own alignment offers, so a
    // partially-filled grid reads as an extension of it rather than a
    // separate setting -- "Default" falls back to today's flush-left.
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
      <div className="bVideoTestimonials">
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
    return (
      <div
        className={`btb-case-study-grid btb-columns-${previewCols} btb-columns-tablet-${tablet} btb-columns-mobile-${mobile}`}>
        {items.map((item, index) => {
          const sections = item.sections || [
            {
              title: item.challengeTitle ?? item.challengeLabel ?? "Challenge",
              content:
                item.challenge ??
                "The customer needed a reliable solution to improve their workflow.",
            },
            {
              title: item.solutionTitle ?? item.solutionLabel ?? "Solution",
              content:
                item.solution ??
                item.reviewText ??
                "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
            },
            {
              title: item.resultTitle ?? item.resultLabel ?? "Result",
              content:
                item.result ??
                "95% improvement in efficiency and customer satisfaction.",
            },
          ];

          return (
            <div key={index} className="btb-case-study">
              <div className="btb-cs-header">
                {/* Wrapper is rendered on both sides so the editor and the
                    front end keep identical markup; it only carries the
                    positioning the upload overlay needs. */}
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
                  <span className="btb-cs-deg">{item.deg || "Developer"}</span>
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

    // Same markup and custom properties as the block's own editor.
    //
    // This used to render a `.btb-client-logos` grid of its own with the gap
    // and the logo height written into the stylesheet as literals, so four of
    // the block's controls -- Column Gap, Row Gap, Logo height and Grayscale --
    // moved the editor preview and nothing else. Matching the editor markup is
    // what makes them reach the page, and it is the markup logos.scss styles.
    return (
      <div className="bClientLogos">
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

    // The spotlight takes the first testimonial, so the grid only ever holds
    // the ones after it -- which is why Columns looks broken here. A hero block
    // ships with a single testimonial and renders no grid at all, so the control
    // has nothing to act on until a second card is added; and with more columns
    // than follower cards the few that exist were squeezed into a fraction of
    // the row with the remaining tracks left empty. Measured at 4 columns and
    // one follower: a 310px card in a 1280px row.
    //
    // Clamping to the number of cards actually in the grid keeps the control
    // honest at every count -- it can still reduce the columns, it just cannot
    // ask for more tracks than there are cards to fill them.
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

        {/* The popup used to be built entirely out of inline styles -- overlay
            colour, panel background, width, padding, radius, the close button
            and every one of the five text parts. Inline styles outrank even the
            ID-scoped rules Style.js emits, so the whole Style tab missed the one
            thing this block exists to show: the panel stayed #fff however the
            palette was set, which on a dark palette opened a white popup out of
            a dark card.

            Everything below is class-driven now. The stylesheet carries the
            same values it had inline, so an untouched block is unchanged, and
            the parts are named in Style.js's selector lists so the Card, Image,
            Name, Designation and Review Text panels all reach inside. */}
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
              // -1 so it can be focused programmatically on open without
              // joining the page's tab order.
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
                {/* The glyph is the icon; the name comes from aria-label,
                    because "×" is read as "times" or skipped entirely. */}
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
                  {/* A run of star glyphs is read one "black star" at a time.
                      One label, and the glyphs themselves are decoration. */}
                  <div
                    className="btb-modal-rating"
                    role="img"
                    aria-label={sprintf(
                      /* translators: %s: rating out of five */
                      __("Rated %s out of 5", "b-testimonials-block"),
                      String(activeModalItem.rating || 5),
                    )}>
                    <span aria-hidden="true">
                      {"★".repeat(activeModalItem.rating || 5)}
                    </span>
                  </div>
                </div>
              </div>
              <p className="btb-modal-review">
                &quot;{activeModalItem.reviewText || ""}&quot;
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

            // One state class, not two. This was `${isTop ? 'is-top' : ''}`
            // followed by a separate `is-behind-N` / `is-hidden` ternary, so the
            // top card came out as `is-top is-hidden`: both classes carry the
            // same specificity and `.is-hidden` is declared last, so it won with
            // `opacity: 0`. Every stack rendered its front card invisible, and a
            // stack of one -- which is the default -- showed nothing at all. The
            // front-end view script assigns these exclusively already, but it
            // returns early on a single card, so it never repaired that case.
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

  // The block keeps its own identity classes; the arrangement adds its own on
  // top. The one exception is a layout that only ever named an arrangement
  // (default/slider/masonry/list/marquee) -- once an explicit arrangement is
  // chosen, keeping the old class would let two arrangements style the same
  // element, e.g. marquee's overflow rules wrapping a Swiper.
  const identityClasses =
    ARRANGEMENTS.includes(layout) && arrangement !== layout
      ? []
      : [`${layout}-layout`, `btb-${layout}-layout`];

  const sectionClasses = [
    "layoutSection",
    ...identityClasses,
    // Deduped: for a block whose layout already names its arrangement, the two
    // produce the same class.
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
            if (isBackend) {
              return (
                <Masonry
                  columnsCount={previewCols}
                  gutter={`${rowGap} ${columnGap}`}>
                  {masonryItems}
                </Masonry>
              );
            }

            return (
              <ResponsiveMasonry
                columnsCountBreakPoints={{
                  0: mobile,
                  641: tablet,
                  1025: desktop,
                }}>
                <Masonry
                  columnsCount={desktop}
                  gutter={`${rowGap} ${columnGap}`}>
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
