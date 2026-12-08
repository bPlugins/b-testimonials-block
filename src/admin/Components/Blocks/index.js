import { useEffect, useState } from "react";
import { __ } from "@wordpress/i18n";
import "../../../../../bpl-tools/Admin/Blocks/style.scss";
import Button from "../../../../../bpl-tools/Components/Button/Button";
import Toast from "../../../../../bpl-tools/Admin/Blocks/Toast";
import { closeIcon, searchIcon } from "../../../../../bpl-tools/utils/icons";
import Block from "./Block";

const isPublished = (b) => "published" === b.status || !b.status;

const Blocks = ({ disabledBlocks, onChange, allBlocks, status }) => {
  const publishedBlocks = allBlocks.filter(isPublished);
  const [isSaving, setIsSaving] = useState(false);
  const [disableBlockName, setDisableBlockName] = useState(disabledBlocks || []);
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState(null);

  // Compared by value, so a new array with the same names does not reset it.
  const disabledKey = JSON.stringify(disabledBlocks || []);
  useEffect(() => setDisableBlockName(JSON.parse(disabledKey)), [disabledKey]);

  useEffect(() => {
    if ("loading" === status) {
      setToast({ message: __("Loading...", "b-testimonials-block"), type: "loading" });
      setIsSaving(true);
    } else if ("success" === status || "error" === status) {
      setToast(
        "success" === status
          ? { message: __("Saved successfully!", "b-testimonials-block"), type: "success" }
          : { message: __("Failed to save", "b-testimonials-block"), type: "error" }
      );
      setIsSaving(false);
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const save = (names) => {
    setDisableBlockName(names);
    onChange?.(names);
    setToast({ message: __("Saving changes...", "b-testimonials-block"), type: "loading" });
    setIsSaving(true);
  };

  const handleCheckboxChange = (blockName, isChecked) =>
    save(
      isChecked
        ? disableBlockName.filter((name) => name !== blockName)
        : [...disableBlockName, blockName]
    );

  // Required blocks stay on.
  const handleDeactivateAll = () =>
    save(
      publishedBlocks.flatMap((block) =>
        Array.isArray(block.children)
          ? block.children.filter((child) => !child.required).map((child) => child.name)
          : block.required
            ? []
            : [block.name]
      )
    );

  const term = searchTerm.toLowerCase();
  const matches = (b) => b.title?.toLowerCase().includes(term);
  const filtered = publishedBlocks.filter(
    (block) => matches(block) || (Array.isArray(block.children) && block.children.some(matches))
  );
  const groups = filtered.filter((b) => Array.isArray(b.children));
  const singles = filtered.filter((b) => !Array.isArray(b.children));

  const renderBlock = (block) => (
    <Block
      key={block.name}
      block={block}
      disableBlockName={disableBlockName}
      handleCheckboxChange={handleCheckboxChange}
      isSaving={isSaving}
    />
  );

  return (
    <div className="bPlDashboardBlocks">
      {toast && <Toast message={toast.message} type={toast.type} />}

      <div className="blocksTop">
        <h2>{__("All Blocks", "b-testimonials-block")}</h2>

        <div className="blocksSearch">
          {searchIcon}

          <input
            type="text"
            placeholder={__("Search...", "b-testimonials-block")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          {searchTerm && (
            <span
              role="button"
              tabIndex={0}
              aria-label={__("Clear search", "b-testimonials-block")}
              onClick={() => setSearchTerm("")}
              onKeyDown={(e) => ("Enter" === e.key || " " === e.key) && setSearchTerm("")}
            >
              {closeIcon}
            </span>
          )}
        </div>

        <Button className="bBlocksDashboardBtn actionBtn activeAllBtn" onClick={() => save([])}>
          {__("Activate All", "b-testimonials-block")}
        </Button>

        <Button className="bBlocksDashboardBtn actionBtn deActiveAllBtn" onClick={handleDeactivateAll}>
          {__("Deactivate All", "b-testimonials-block")}
        </Button>
      </div>

      {!filtered.length ? (
        <h3 className="noBlocksFound">{__("No blocks found matching your search...", "b-testimonials-block")}</h3>
      ) : (
        <div className="blocksContent">
          {groups.map((group) => (
            <div key={group.title} className="blocksGroup">
              <h3 className="groupTitle">{group.title}</h3>
              <div className="dashboardBlocks">{group.children.filter(isPublished).map(renderBlock)}</div>
            </div>
          ))}

          {singles.length > 0 && <div className="dashboardBlocks">{singles.map(renderBlock)}</div>}
        </div>
      )}
    </div>
  );
};

export default Blocks;
