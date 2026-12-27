// Webpack loader: texts in bpl-tools' screens that say something else in this plugin.
// Getting Started links to the FAQ, and Settings says what an uninstall really removes.
const WORDING = {
  "Read the Full Documentation": "Questions and Answers",
  "Browse guides, settings reference, and examples for every feature.": "Common questions about this plugin, answered on WordPress.org.",
  "Read Documentation →": "Read the FAQ →",
  "All plugin data will be permanently removed if the plugin is uninstalled.": "The data listed below will be permanently removed if the plugin is uninstalled.",
  "Even if you deactivate or uninstall the plugin, your settings and data stay intact.": "Your settings and data stay if you deactivate or uninstall the plugin. Uninstalling removes only API keys, access tokens and temporary data.",
  "When enabled, every piece of %s data is wiped from your database the moment the plugin is uninstalled.": "When enabled, the %s data listed below is deleted when the plugin is uninstalled.",
};

module.exports = (source) =>
  Object.entries(WORDING).reduce((out, [from, to]) => out.replace(from, to), source);
