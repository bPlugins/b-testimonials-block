// Webpack loader: removes sanitizeFile() from bpl-tools' SVG sanitizer. Nothing calls it, and
// it holds the only fetch() of that file.
module.exports = (source) =>
  source.replace(/[ \t]*\/\/ Sanitize from a File object \/ URL\r?\n\tasync sanitizeFile\(file\) \{[\s\S]*?\n\t\}\r?\n/, "");
