// Webpack loader: empties the crown, lock and upgrade icons in bpl-tools' icon files.
module.exports = (source) =>
  source.replace(/export const (crownIcon|lockIcon|upgradeProIcon) = <svg[\s\S]*?<\/svg>;?/g, "export const $1 = null;");
