// Webpack loader: gives the class names of bpl-tools' controls this plugin's prefix.
// The same names in the styles are renamed in webpack.config.js.
const NAMES = ["bDevicePopup", "bDevice", "iconButton", "activeLink", "sides", "active"];
const inClass = new RegExp(`(className ?= ?\\{?['"\`]|\\? ')(${NAMES.join("|")})(?=['"\` ])`, "g");
// bPlPanelBody and the like. The dashboard has a screen of its own, printed by PHP too, and keeps its names.
const SHARED = /(?<![\w-])bPl(?!Dashboard|Button)(?=[A-Z"\]])/g;

module.exports = function (source) {
  const isLibraryControl = /bpl-tools[\\/]Components[\\/]/.test(this.resourcePath);
  const own = isLibraryControl ? source.replace(inClass, "$1bpbtb-$2") : source;
  return own.replace(SHARED, "bpbtb-bPl");
};
module.exports.NAMES = NAMES;
module.exports.SHARED = SHARED;
