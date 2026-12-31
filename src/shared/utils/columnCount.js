/**
 * A usable number of columns, also when the block saved text or an extreme value.
 *
 * @param {*}      value Saved value.
 * @param {number} rest  Used when the value is not a number.
 * @return {number} 1 to 12.
 */
export const columnCount = (value, rest) =>
  Math.min(Math.max(parseFloat(value) || rest, 1), 12);
