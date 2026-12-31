import { useRefEffect } from "@wordpress/compose";
import { keepOldClasses } from "./oldClasses";

const keepWhereNeeded = (root) => (window.bpbtbOldNames ? keepOldClasses(root) : undefined);

// Ref for useBlockProps: a site's own CSS works in the editor as on the page.
export const useOldClasses = () => useRefEffect(keepWhereNeeded, []);
