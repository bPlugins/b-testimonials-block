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

// bpl-tools' shared styles carry rules for parts this plugin never renders: Pro labels, plan
// badge, upgrade button, sale tag, video popup, demo gallery, calendar and icon colour.
const unusedPart =
  /\.(labelPro|bplProIdentifier|planBadge|upgrade|onSale|bPlNowEditing|bPlVideoModal\w*|bPlDashboardDemosGallery|CalendarDay\w*|DayPickerNavigation\w*|bPlAutoTab|helpTooltip|bPlBlockIcon)\b/;
const dropUnusedRules = {
  postcssPlugin: "drop-unused-rules",
  AtRule: {
    keyframes: (atRule) => {
      if (/^bPlVideo(FadeIn|Pop)$/.test(atRule.params)) {
        atRule.remove();
      }
    },
  },
  Rule: (rule) => {
    if (!unusedPart.test(rule.selector)) {
      return;
    }
    const kept = rule.selectors.filter((selector) => !unusedPart.test(selector));
    if (kept.length) {
      rule.selectors = kept;
    } else {
      rule.remove();
    }
  },
};

// bpl-tools' editor stylesheet has generic rules that would restyle other plugins and the
// core editor: the .mt10 / .gap0 style spacing classes, a full-width block rule, a dashicon
// rule and a rule on the core editor canvas. Here they are limited to this plugin's own panels
// and blocks, and the canvas rule is dropped (bpl-tools is untouched).
const OWN_PANELS = ':is(.btbInspector, .components-popover[class*="bPl"], .components-modal__frame[class*="bPl"])';
const scopeBplToolsStyles = {
  postcssPlugin: "scope-bpl-tools-styles",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/bpl-tools[\\/]Components[\\/]style\.scss/.test(file)) {
      return;
    }
    root.each((node) => {
      if (node.type !== "rule") {
        return;
      }
      const selectors = node.selectors.map((selector) => {
        if (selector === ".edit-post-visual-editor .editor-styles-wrapper") {
          return null;
        }
        if (/^\.(gap|mt|mb|ml|mr)\d+$/.test(selector)) {
          return OWN_PANELS + " " + selector;
        }
        if (/^(\.block-editor-block-list__block|\.wp-block)\[data-align=.?full.?\]$/.test(selector)) {
          return '.wp-block[data-type^="bptmb/"][data-align=full]';
        }
        if (selector === ".components-button.has-icon .dashicon") {
          return OWN_PANELS + " " + selector;
        }
        return selector;
      }).filter(Boolean);
      if (!selectors.length) {
        node.remove();
        return;
      }
      node.selectors = Array.from(new Set(selectors));
    });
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
            dropUnusedRules,
            scopeBplToolsStyles,
          ],
        },
      },
    };
  }
  return loader;
};

// The crown, lock and upgrade icons belong to Pro screens this plugin never shows.
const dropProIcons = {
  test: /bpl-tools[\\/](Admin[\\/])?utils[\\/]icons\.js$/,
  enforce: "pre",
  loader: path.resolve(__dirname, "scripts/drop-pro-icons.js"),
};

const rules = [
  dropProIcons,
  ...defaultConfig.module.rules.map((rule) =>
    Array.isArray(rule.use) ? { ...rule, use: rule.use.map(withLoaderTweaks) } : rule,
  ),
  // The Video Testimonials sample video ships with the plugin.
  {
    test: /\.mp4$/i,
    type: "asset/resource",
    generator: { filename: "media/[name].[hash:8][ext]" },
  },
];

const minimizer = (defaultConfig.optimization?.minimizer || []).map(
  (plugin) => {
    if (plugin?.options && "parallel" in plugin.options) {
      plugin.options.parallel = 2;
    }
    return plugin;
  },
);

// wp.org wants every PHP file to stop direct access, the generated *.asset.php
// files too, so each one gets the ABSPATH check in front of its return.
class AssetPhpGuard {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap("AssetPhpGuard", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "AssetPhpGuard", stage: Compilation.PROCESS_ASSETS_STAGE_REPORT },
        (assets) => {
          Object.keys(assets)
            .filter((name) => name.endsWith(".asset.php"))
            .forEach((name) => {
              const source = assets[name].source().toString();
              if (source.startsWith("<?php return")) {
                compilation.updateAsset(
                  name,
                  new sources.RawSource(source.replace("<?php ", "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ")),
                );
              }
            });
        },
      );
    });
  }
}

module.exports = {
  ...defaultConfig,
  module: { ...defaultConfig.module, rules },
  // bpl-tools sources sit outside this folder. Their packages come from this
  // plugin's node_modules, so package-lock.json pins every version.
  resolve: {
    ...defaultConfig.resolve,
    modules: [path.resolve(__dirname, "node_modules"), "node_modules"],
  },
  entry: {
    ...defaultConfig.entry(),
    "admin-dashboard": "./src/admin/dashboard.js",
    "admin/post": "./src/admin/post.js",
    "blocks/index": "./src/blocks/index.js",
    "blocks/view": "./src/blocks/view.js",
  },
  plugins: [...plugins, new ESLintPlugin({ threads: false }), new AssetPhpGuard()],
  optimization: { minimizer },
};
