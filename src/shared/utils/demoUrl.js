/**
 * Demo links for the editor's two block pickers.
 *
 * The URLs are resolved in PHP by `bpbtb_demo_url()` and handed over on
 * `window.bpbtbDemos` -- see includes/demo-links.php.
 *
 * Both helpers return an empty string when there is nothing to link to, so the
 * caller renders no link rather than a dead one. That is the honest answer for a
 * block that is switched off (it has no entry) and for any editor served without
 * the inline script.
 */

/**
 * The live demo for one block.
 *
 * @param {string} blockName Registered name, with or without the `bptmb/` prefix.
 * @return {string} Absolute URL, or '' if this block has no demo.
 */
export const getDemoUrl = ( blockName = '' ) => {
	const slug = blockName.replace( /^bptmb\//, '' );

	return window.bpbtbDemos?.urls?.[ slug ] || '';
};

/**
 * Where the whole collection is browsed.
 *
 * @return {string} Absolute URL, or '' if none was supplied.
 */
export const getDemoIndexUrl = () => window.bpbtbDemos?.index || '';
