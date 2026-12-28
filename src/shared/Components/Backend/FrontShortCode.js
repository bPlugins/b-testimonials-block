import { useRef } from "react";
import { __ } from "@wordpress/i18n";

const FrontShortCode = ({ shortCode }) => {
  const inputRef = useRef(null);
  const tooltip = useRef(null);

  const showCopied = () => {
    if (tooltip.current) {
      tooltip.current.textContent = __("Copied Successfully!", "b-testimonials-block");
      setTimeout(() => {
        if (tooltip.current) {
          tooltip.current.textContent = __("Copy To Clipboard", "b-testimonials-block");
        }
      }, 1500);
    }
  };

  const handleCopyShortCode = () => {
    const input = inputRef.current;
    if (input) {
      input.select();
      // navigator.clipboard only exists on https sites.
      if (navigator.clipboard) {
        navigator.clipboard.writeText(shortCode).then(showCopied);
      } else if (input.ownerDocument.execCommand("copy")) {
        showCopied();
      }
    }
  };

  return (
    <div className="bpbtbShortcodeBar">
      <div className="bpbtbShortcodeInputGroup">
        <input ref={inputRef} readOnly value={shortCode} />
        <button type="button" onClick={handleCopyShortCode} className="bpbtbShortcodeCopy">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          <span ref={tooltip} className="bpbtbShortcodeTooltip">
            {__("Copy To Clipboard", "b-testimonials-block")}
          </span>
        </button>
      </div>
      <span className="bpbtbShortcodeLabel">
        {__(
          "Copy this Block Shortcode and use it anywhere: it's different from the Classic Shortcode for a single testimonial in All Testimonials.",
          "b-testimonials-block",
        )}
      </span>
    </div>
  );
};
export default FrontShortCode;
