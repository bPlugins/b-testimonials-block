import { __ } from "@wordpress/i18n";
import { demoIcon, docsIcon } from "../../../../../bpl-tools/utils/icons";

const Block = ({ block, disableBlockName, handleCheckboxChange, isSaving }) => {
  const { name, title, icon, demo, docs, badge = "", required = false } = block;
  const enabled = !disableBlockName.includes(name);

  return (
    <div className={`block ${!enabled ? "disabled" : ""}`}>
      <div className="icon">{icon}</div>

      <div className="name">
        <p className="blockTitle">{title}</p>
      </div>

      {demo && (
        <a className="actionBtn" href={demo} target="_blank" rel="noopener noreferrer">
          {demoIcon}
        </a>
      )}

      {docs && (
        <a className="actionBtn" href={docs} target="_blank" rel="noopener noreferrer">
          {docsIcon}
        </a>
      )}

      {badge && <p className="blockBadge">{badge}</p>}

      {required && <p className="blockBadge blockRequiredBadge">{__("Required", "b-testimonials-block")}</p>}

      <label className="toggleSwitch">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => handleCheckboxChange(name, e.target.checked)}
          disabled={isSaving || required}
        />
        <span className="slider"></span>
        <span className="screen-reader-text">{title}</span>
      </label>
    </div>
  );
};

export default Block;
