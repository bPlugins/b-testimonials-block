const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const path = require("path");
const postcssNesting = require("postcss-nesting");
const { NAMES: LIBRARY_NAMES, SHARED: SHARED_NAMES, PAGE_NAMES } = require("./scripts/library-names");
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

// bpl-tools' shared styles carry rules for parts this plugin never renders: plan badge,
// upgrade button, demo gallery, calendar, icon colour, the media, url and colour popover controls,
// the dashboard's extra button styles, header links, chips and video banner caption,
// and the help links, small tabs and icon categories.
const unusedPart =
  /\.(planBadge|upgrade|bPlNowEditing|bPlDashboardDemosGallery|CalendarDay\w*|DayPickerNavigation\w*|bPlAutoTab|helpTooltip|bPlBlockIcon|rateUs|bPlMediaArea\w*|bPlUrlInput|bPlColorPopover|bPlCustomPopover\w*|bPlInspectorInfo|bPlDashboardContainer|bPlDashboardButtons|bPlMediaPlaceholder|flex[1-6]|navButtons|playBtn|bannerCaption|formatChip|ghostBtn|variant-secondary|variant-danger|size-medium|size-small|helpItem|bPlTabPanel\.(mini|small)|bPl-icon-library-iconCategory|bPl-icon-singleCategory|css-\w+-(BeforeIconWrapper|ThumbWrapper|Wrapper))\b/;
const dropUnusedRules = {
  postcssPlugin: "drop-unused-rules",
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

// bpl-tools' control styles start with spacing classes marked !important. Keep the ones in use
// and limit them to this plugin's own panels, so they never reach another plugin.
const OWN_PANELS = ':is(.bpbtbInspector, .components-popover[class*="bPl"], .components-modal__frame[class*="bPl"])';
const usedSpacing = /^\.bPl(MT(0|5|10|15|20)|MB(0|5|10|15))$/;
const libraryName = new RegExp(`\\.(${LIBRARY_NAMES.join("|")})(?![\\w-])`, "g");
const pageName = new RegExp(`\\.(${PAGE_NAMES.join("|")})(?![\\w-])`, "g");
const libraryKeyframes = /\bbpl(?=[A-Z])/gi;
const scopeLibraryStyles = {
  postcssPlugin: "scope-library-styles",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/bpl-tools[\\/]/.test(file)) {
      return;
    }
    root.walkAtRules(/keyframes$/, (atRule) => {
      atRule.params = atRule.params.replace(libraryKeyframes, "bpbtb");
    });
    root.walkDecls(/^animation(-name)?$/, (decl) => {
      decl.value = decl.value.replace(libraryKeyframes, "bpbtb");
    });
    root.walkRules((rule) => {
      if (/^\.bPl(Gap|M[TBLR])\d+$/.test(rule.selector)) {
        if (usedSpacing.test(rule.selector)) {
          rule.selector = OWN_PANELS + " " + rule.selector;
        } else {
          rule.remove();
        }
        return;
      }
      rule.selector = rule.selector.replace(/,\s*\.bPlDashboardBlocksCard(?=\))/g, "");
      if (/bpl-tools[\\/]Components[\\/]/.test(file)) {
        rule.selector = rule.selector.replace(libraryName, ".bpbtb-$1");
      }
    });
  },
};

const nameVariables = (css) =>
  css.replace(/--bpl-dashboard-/g, "--bpbtb-dashboard-").replace(/--accent\b/g, "--bpbtb-accent");
const nameLibraryStyles = {
  postcssPlugin: "name-library-styles",
  OnceExit(root) {
    root.walkRules((rule) => {
      rule.selector = rule.selector.replace(SHARED_NAMES, "bpbtb-").replace(pageName, ".bpbtb-$1");
    });
    root.walkDecls((decl) => {
      decl.prop = nameVariables(decl.prop);
      decl.value = nameVariables(decl.value);
    });
  },
};

// Swiper's styles are written for the whole page. Keep them inside this plugin's blocks, so
// another plugin's slider keeps its look. :where() adds no weight, so overrides work as before.
const SWIPER_DEFAULTS = { "--swiper-theme-color": "#007aff", "--swiper-navigation-size": "44px" };
const scopeSwiperStyles = {
  postcssPlugin: "scope-swiper-styles",
  OnceExit(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/node_modules[\\/]swiper[\\/]/.test(file)) {
      return;
    }
    root.walkAtRules(/keyframes$/, (atRule) => {
      atRule.params = atRule.params.replace(/^swiper-/, "bpbtb-swiper-");
    });
    root.walkDecls(/^animation(-name)?$/, (decl) => {
      decl.value = decl.value.replace(/\bswiper-preloader-spin\b/g, "bpbtb-swiper-preloader-spin");
    });
    root.walkRules((rule) => {
      if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) {
        return;
      }
      if (rule.selector === ":root") {
        rule.walkDecls((decl) => {
          if (decl.value === SWIPER_DEFAULTS[decl.prop]) {
            decl.remove();
          }
        });
        if (!rule.nodes.some((node) => node.type === "decl")) {
          rule.remove();
        }
        return;
      }
      rule.selectors = rule.selectors.map((selector) => `:where(.bpbtb-testimonials) ${selector}`);
    });
    root.walkDecls((decl) => {
      decl.value = decl.value.replace(/var\((--swiper-[\w-]+)\)/g, (all, name) =>
        SWIPER_DEFAULTS[name] ? `var(${name}, ${SWIPER_DEFAULTS[name]})` : all,
      );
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
    // Without charset: false every file with a special character starts with a
    // byte-order mark, which breaks the first selector once files are joined.
    return {
      ...loader,
      options: {
        ...loader.options,
        api: "modern",
        sassOptions: { ...loader.options?.sassOptions, charset: false },
      },
    };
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
            scopeLibraryStyles,
            nameLibraryStyles,
            scopeSwiperStyles,
          ],
        },
      },
    };
  }
  return loader;
};

// The crown, lock, key and upgrade icons belong to Pro screens this plugin never shows.
const dropProIcons = {
  test: /bpl-tools[\\/](Admin[\\/])?utils[\\/]icons\.js$/,
  enforce: "pre",
  loader: path.resolve(__dirname, "scripts/drop-pro-icons.js"),
};

const dropUnusedFetch = {
  test: /bpl-tools[\\/]utils[\\/]common\.js$/,
  enforce: "pre",
  loader: path.resolve(__dirname, "scripts/drop-unused-fetch.js"),
};

const wording = {
  test: /bpl-tools[\\/]Admin[\\/](Welcome[\\/]GettingStarted|Settings)[\\/]index\.js$/,
  enforce: "pre",
  loader: path.resolve(__dirname, "scripts/wording.js"),
};

const libraryNames = {
  test: /\.js$/,
  include: [/bpl-tools[\\/]/, path.resolve(__dirname, "src")],
  enforce: "pre",
  loader: path.resolve(__dirname, "scripts/library-names.js"),
};

const rules = [
  dropProIcons,
  dropUnusedFetch,
  wording,
  libraryNames,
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
  output: { ...defaultConfig.output, uniqueName: "bpbtb", chunkLoadingGlobal: "webpackChunkbpbtb" },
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
