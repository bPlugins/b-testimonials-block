import { useState } from "react";
import { __ } from "@wordpress/i18n";

// Opt-in switch for loading Google Fonts. Saved through admin-ajax.
const GoogleFontsSetting = ({ googleFonts = false, googleFontsNonce, ajaxAction }) => {
  const [enabled, setEnabled] = useState(!!googleFonts);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const onChange = async (e) => {
    const next = e.target.checked;
    const body = new FormData();
    body.append("action", ajaxAction);
    body.append("nonce", googleFontsNonce);
    body.append("enabled", String(next));

    setBusy(true);
    setNotice("");
    try {
      const res = await fetch(window.ajaxurl, { method: "POST", body, credentials: "same-origin" });
      const json = await res.json();
      if (!json.success) throw new Error("save failed");
      setEnabled(!!json.data.enabled);
      setNotice(__("Saved.", "b-testimonials-block"));
    } catch (err) {
      setNotice(__("Could not save the setting.", "b-testimonials-block"));
    }
    setBusy(false);
  };

  return (
    <div style={{ maxWidth: 960, margin: "0 auto 24px", padding: "16px 20px", background: "#fff", border: "1px solid #dcdcde" }}>
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
        <input type="checkbox" checked={enabled} onChange={onChange} disabled={busy} />
        {__("Load Google Fonts for typography (sends visitor IP to Google)", "b-testimonials-block")}
      </label>
      <p style={{ margin: "8px 0 0", color: "#646970" }}>
        {__("Off by default. When off, a chosen font family still applies and falls back to the system fonts.", "b-testimonials-block")}
        {notice && <strong style={{ marginLeft: 8 }}>{notice}</strong>}
      </p>
    </div>
  );
};

export default GoogleFontsSetting;
