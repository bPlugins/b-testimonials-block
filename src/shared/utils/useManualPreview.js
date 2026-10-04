import { useEffect, useMemo, useRef, useState } from "react";

import { supportsShowMore } from "./layoutFeatures";
import { collectCategories } from "./categories";
import { itemMatches } from "./filterItems";

/**
 * The filter bar, search box and Show More button for a manual source block in
 * the editor, working the way they do on the page.
 *
 * The cards in the editor are the ones being edited, and the sidebar edits a
 * card by its position in `items`. So the Layout gets only the cards that are
 * showing, and positions are translated both ways: `toLayout` turns the card
 * being edited into its place on screen, `fromLayout` turns a click on screen
 * back into the real card.
 *
 * Two rules keep editing from getting lost:
 * - Picking a filter or typing a search that hides the card being edited moves
 *   the editing to the first card still showing.
 * - Picking a hidden card in the sidebar clears the filter and search, and the
 *   card being edited is always shown even if Show More would hide it.
 *
 * @param {Object}   props
 * @param {boolean}  props.enabled        False for the CPT source, which has its own view.
 * @param {Array}    props.items          All cards.
 * @param {Object}   props.attributes     Block attributes.
 * @param {number}   props.activeIndex    Card being edited, by its place in items.
 * @param {Function} props.setActiveIndex Setter for activeIndex.
 */
const useManualPreview = ({
  enabled,
  items,
  attributes,
  activeIndex,
  setActiveIndex,
}) => {
  const showFilter = enabled && !!attributes?.showFilter;
  const showSearch = enabled && !!attributes?.showSearch;

  const showMore =
    attributes?.showMore &&
    "object" === typeof attributes.showMore &&
    !Array.isArray(attributes.showMore)
      ? attributes.showMore
      : {};
  const moreOn = enabled && !!showMore.enabled && supportsShowMore(attributes);
  const firstCount = Math.max(1, parseInt(showMore.initial, 10) || 6);
  const stepCount = Math.max(1, parseInt(showMore.step, 10) || firstCount);

  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(firstCount);

  // A new filter, search or setting starts again from the first batch, as on
  // the page.
  useEffect(() => {
    setVisible(firstCount);
  }, [firstCount, category, search]);

  // Turning a control off forgets what it was set to, so turning it back on
  // does not bring back a hidden filter.
  useEffect(() => {
    if (!showFilter) setCategory("");
  }, [showFilter]);
  useEffect(() => {
    if (!showSearch) setSearch("");
  }, [showSearch]);

  const categories = useMemo(() => collectCategories(items), [items]);

  // Positions in `items` of the cards the filter and search let through.
  const matched = useMemo(
    () =>
      items.reduce((list, item, index) => {
        if (itemMatches(item, { category, search, showFilter, showSearch })) {
          list.push(index);
        }
        return list;
      }, []),
    [items, category, search, showFilter, showSearch],
  );

  const activePos = matched.indexOf(activeIndex);
  const limit = moreOn ? Math.max(visible, activePos + 1) : matched.length;
  const shown = matched.slice(0, limit);
  const hasMore = moreOn && matched.length > shown.length;

  // A filter or search that hides the card being edited: edit the first card
  // still showing instead.
  useEffect(() => {
    if (matched.length && !matched.includes(activeIndex)) {
      setActiveIndex(matched[0]);
    }
    // Only when the filter itself changes. A new activeIndex is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, search]);

  // A card picked in the sidebar (or just added) that the filter hides: clear
  // the filter so the card being edited is on screen.
  const lastActive = useRef(activeIndex);
  useEffect(() => {
    if (lastActive.current === activeIndex) {
      return;
    }
    lastActive.current = activeIndex;

    if (!matched.includes(activeIndex) && (category || search)) {
      setCategory("");
      setSearch("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  return {
    filterProps: {
      categories,
      active: category,
      search,
      onCategory: setCategory,
      onSearch: setSearch,
      showFilter,
      showSearch,
      resultCount: matched.length,
    },
    showFilterBar: showFilter || showSearch,
    shown,
    hasMore,
    showMoreLabel: showMore.label || "",
    onMore: () => setVisible(Math.max(visible, activePos + 1) + stepCount),
    toLayout: Math.max(0, shown.indexOf(activeIndex)),
    fromLayout: (pos) => {
      if (undefined !== shown[pos]) {
        setActiveIndex(shown[pos]);
      }
    },
  };
};

export default useManualPreview;
