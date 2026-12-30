// Webpack loader: gives the class names of bpl-tools' controls this plugin's prefix.
// The same names in the styles are renamed in webpack.config.js.
const NAMES = ["bDevicePopup", "bDevice", "iconButton", "activeLink", "sides", "active"];
// Class names of the dashboard and the item cards that had no prefix. The styles are renamed in webpack.config.js.
const PAGE_NAMES = ["blockTitle", "actionBtn", "blockBadge", "blockRequiredBadge", "toggleSwitch", "blocksTop", "blocksSearch", "search-input", "bBlocksDashboardBtn", "activeAllBtn", "deActiveAllBtn", "noBlocksFound", "blocksContent", "blocksGroup", "groupTitle", "dashboardBlocks", "statusRow", "activeStatus", "statusDot", "versionBadge", "tagline", "actionButtons", "primaryBtn", "secondaryBtn", "settingsCard", "settingsCardHead", "settingsCardFoot", "toggleRow", "settingsToggle", "toggleSlider", "toggleLabel", "settingsSaving", "heroRow", "singleCol", "contentRow", "bplItemTitle", "addItem", "itemAction", "removeItem", "duplicateItem", "addRemoveItems", "editItem", "pluginInfo", "pluginVersion", "navLink"];
const inPageClass = new RegExp(`(?<=["'\`\\s])(${PAGE_NAMES.join("|")})(?=["'\`\\s])`, "g");
const inClass = new RegExp(`(className ?= ?\\{?['"\`]|\\? ')(${NAMES.join("|")})(?=['"\` ])`, "g");
// bPlPanelBody, bPlDashboard and the like. includes/admin-menu.php prints the dashboard ones too.
const SHARED = /(?<![\w-])(?=bPl[A-Z"\]]|bplHamburger)/g;

module.exports = function (source) {
  const isLibraryControl = /bpl-tools[\\/]Components[\\/]/.test(this.resourcePath);
  const own = isLibraryControl ? source.replace(inClass, "$1bpbtb-$2") : source;
  const named = own
    .replace(SHARED, "bpbtb-")
    .split("\n")
    .map((line) => (line.includes("className") ? line.replace(inPageClass, "bpbtb-$1") : line))
    .join("\n");
  // The color of the dashboard's demo cards.
  return /bpl-tools[\\/]/.test(this.resourcePath)
    ? named.replace(/(["'`])--accent\b/g, "$1--bpbtb-accent")
    : named;
};
module.exports.NAMES = NAMES;
module.exports.PAGE_NAMES = PAGE_NAMES;
module.exports.SHARED = SHARED;
