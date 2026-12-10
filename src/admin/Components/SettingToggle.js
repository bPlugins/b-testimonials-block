import { useState } from "react";
import { __ } from "@wordpress/i18n";

// An on/off card on the Settings page, saved through admin-ajax.
const SettingToggle = ({ value = false, nonce, ajaxAction, title, description, label, onText, offText }) => {
  const [enabled, setEnabled] = useState(!!value);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const onChange = async (e) => {
    const next = e.target.checked;
    const body = new FormData();
    body.append("action", ajaxAction);
    body.append("nonce", nonce);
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

  const [stateTitle, stateText] = enabled ? onText : offText;

  return (
    <section className="settingsCard bpbtbToggleCard">
      <header className="settingsCardHead">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>

      <footer className="settingsCardFoot">
        <div className="toggleRow">
          <label className="settingsToggle">
            <input type="checkbox" checked={enabled} onChange={onChange} disabled={busy} aria-label={label} />
            <span className="toggleSlider" />
          </label>

          <div className="toggleLabel">
            <strong>{stateTitle}</strong>
            <span>{stateText}</span>
          </div>
        </div>

        {busy ? <span className="settingsSaving">{__("Saving...", "b-testimonials-block")}</span> : notice && <span className="settingsSaving" role="status">{notice}</span>}
      </footer>
    </section>
  );
};

export default SettingToggle;
