const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const path = require("path");
const postcssNesting = require("postcss-nesting");
const plugins = defaultConfig.plugins.filter((p) => {
  if (
    Object.values(p).length === 2 &&
    Object.values(p)?.[1]["filename"] &&
    Object.values(p)?.[1]["filename"] === "[name]-rtl.css"
  ) {
    return false;
  }
  return true;
});

// bpl-tools' admin stylesheet @imports Roboto and Lato from Google Fonts. The
// plugin bundles both fonts (assets/admin-fonts.css), so the remote import is
// dropped and the dashboard makes no request to Google.
const dropGoogleFontImports = {
  postcssPlugin: "drop-google-font-imports",
  AtRule: {
    import: (atRule) => {
      if (atRule.params.includes("fonts.googleapis.com")) {
        atRule.remove();
      }
    },
  },
};

// Swiper ships nested CSS, which iOS before 16.5 and other older browsers
// ignore. Flatten it at build time.
const withLoaderTweaks = (loader) => {
  if (typeof loader !== "object") {
    return loader;
  }
  if (loader.loader?.includes("sass-loader")) {
    return { ...loader, options: { ...loader.options, api: "modern" } };
  }
  if (loader.loader?.includes("postcss-loader")) {
    const postcssOptions = loader.options?.postcssOptions || {};
    return {
      ...loader,
      options: {
        ...loader.options,
        postcssOptions: {
          ...postcssOptions,
          plugins: [
            postcssNesting(),
            ...(postcssOptions.plugins || []),
            dropGoogleFontImports,
          ],
        },
      },
    };
  }
  return loader;
};

const rules = defaultConfig.module.rules.map((rule) =>
  Array.isArray(rule.use) ? { ...rule, use: rule.use.map(withLoaderTweaks) } : rule,
);

const minimizer = (defaultConfig.optimization?.minimizer || []).map(
  (plugin) => {
    if (plugin?.options && "parallel" in plugin.options) {
      plugin.options.parallel = 2;
    }
    return plugin;
  },
);

module.exports = {
  ...defaultConfig,
  module: { ...defaultConfig.module, rules },
  entry: {
    ...defaultConfig.entry(),
    "admin-dashboard": "./src/admin/dashboard.js",
    "admin/post": "./src/admin/post.js",
    "blocks/index": "./src/blocks/index.js",
    "blocks/view": "./src/blocks/view.js",
  },
  plugins: [...plugins, new ESLintPlugin({ threads: false })],
  optimization: { minimizer },
};
