// bpl-tools strings get this plugin's text domain, so they can be translated.
module.exports = {
	presets: ["@wordpress/babel-preset-default"],
	plugins: [["../bpl-tools/i18n/babel-plugin-text-domain", { domain: "b-testimonials-block" }]],
};
