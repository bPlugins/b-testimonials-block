// Webpack loader: gives plain class names in bpl-tools' controls this plugin's prefix.
// The same names in the styles are renamed in webpack.config.js.
const NAMES = ["bDevicePopup", "bDevice", "iconButton", "activeLink", "sides", "active"];
const inClass = new RegExp(`(className ?= ?\\{?['"\`]|\\? ')(${NAMES.join("|")})(?=['"\` ])`, "g");

module.exports = (source) => source.replace(inClass, "$1bpbtb-$2");
module.exports.NAMES = NAMES;
