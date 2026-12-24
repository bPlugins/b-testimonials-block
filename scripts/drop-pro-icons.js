// Webpack loader: empties the crown and lock icons in bpl-tools' icon files.
module.exports = (source) =>
  source.replace(/export const (crownIcon|lockIcon) = <svg[\s\S]*?<\/svg>;?/g, "export const $1 = null;");
