import { useState } from "react";

import Blocks from "./Blocks";

/**
 * The All Blocks page: every block, with a switch.
 *
 * The page is ./Blocks, which follows bpl-tools' Admin/Blocks and its design
 * but has no Pro upsell in it.
 *
 * This file is only the wiring: block list in, disabled list out, and one ajax
 * call to store it.
 *
 * The list is sent whole rather than one block at a time. Activate All and
 * Deactivate All would otherwise be forty round trips, and a half-written option
 * is worse than an unsaved one.
 *
 * @param {Object}  props
 * @param {Array}   props.allBlocks      Groups, each with its blocks.
 * @param {Array}   props.disabledBlocks Names switched off, from the option.
 * @param {string}  props.uninstallNonce Nonce for the dashboard's ajax actions.
 */
const AllBlocks = ({
  allBlocks = [],
  disabledBlocks = [],
  uninstallNonce = "",
}) => {
  // '' | 'loading' | 'success' | 'error' -- the component turns this into its
  // own toast, so nothing here has to render one.
  const [status, setStatus] = useState("");

  const save = (disabled) => {
    setStatus("loading");

    // `wp.ajax` is what the Settings page posts through, so both of this
    // dashboard's writes go the same way and share the one nonce action.
    window.wp?.ajax
      ?.post("bpbtbSaveDisabledBlocks", {
        nonce: uninstallNonce,
        disabled,
      })
      ?.done(() => setStatus("success"))
      ?.fail(() => setStatus("error"));
  };

  return (
    <Blocks
      allBlocks={allBlocks}
      disabledBlocks={disabledBlocks}
      status={status}
      onChange={save}
    />
  );
};

export default AllBlocks;
