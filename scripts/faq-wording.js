// Webpack loader: the Getting Started card links to the FAQ, so its text says so.
const WORDING = {
  "Read the Full Documentation": "Questions and Answers",
  "Browse guides, settings reference, and examples for every feature.": "Common questions about this plugin, answered on WordPress.org.",
  "Read Documentation →": "Read the FAQ →",
};

module.exports = (source) =>
  Object.entries(WORDING).reduce((out, [from, to]) => out.replace(from, to), source);
