// Webpack loader: gives the class names of bpl-tools' controls this plugin's prefix.
// The same names in the styles are renamed in webpack.config.js.
const NAMES = ["bDevicePopup", "bDevice", "iconButton", "activeLink", "sides", "active"];
const inClass = new RegExp(`(className ?= ?\\{?['"\`]|\\? ')(${NAMES.join("|")})(?=['"\` ])`, "g");
// bPlPanelBody, bPlDashboard and the like. includes/admin-menu.php prints the dashboard ones too.
const SHARED = /(?<![\w-])(?=bPl[A-Z"\]]|bplHamburger)/g;

module.exports = function (source) {
  const isLibraryControl = /bpl-tools[\\/]Components[\\/]/.test(this.resourcePath);
  const own = isLibraryControl ? source.replace(inClass, "$1bpbtb-$2") : source;
  const named = own.replace(SHARED, "bpbtb-");
  // The color of the dashboard's demo cards.
  return /bpl-tools[\\/]/.test(this.resourcePath)
    ? named.replace(/(["'`])--accent\b/g, "$1--bpbtb-accent")
    : named;
};
module.exports.NAMES = NAMES;
module.exports.SHARED = SHARED;
