import { useState } from "react";
import { __ } from "@wordpress/i18n";

// Opt-in switch for loading Google Fonts, shown as a card on the Settings page. Saved through admin-ajax.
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
    <section className="settingsCard bpbtbFontsCard">
      <header className="settingsCardHead">
        <div>
          <h2>{__("Google Fonts", "b-testimonials-block")}</h2>
          <p>{__("Loads a Google font you pick in the block's typography settings. Visitors' browsers then connect to Google, which sees their IP address. When off, the block uses the visitor's system fonts.", "b-testimonials-block")}</p>
        </div>
      </header>

      <footer className="settingsCardFoot">
        <div className="toggleRow">
          <label className="settingsToggle">
            <input
              type="checkbox"
              checked={enabled}
              onChange={onChange}
              disabled={busy}
              aria-label={__("Load Google Fonts", "b-testimonials-block")}
            />
            <span className="toggleSlider" />
          </label>

          <div className="toggleLabel">
            <strong>{enabled ? __("Google Fonts are ON", "b-testimonials-block") : __("Google Fonts are OFF", "b-testimonials-block")}</strong>
            <span>{enabled ? __("Fonts load from Google", "b-testimonials-block") : __("System fonts are used", "b-testimonials-block")}</span>
          </div>
        </div>

        {busy ? <span className="settingsSaving">{__("Saving...", "b-testimonials-block")}</span> : notice && <span className="settingsSaving" role="status">{notice}</span>}
      </footer>
    </section>
  );
};

export default GoogleFontsSetting;
