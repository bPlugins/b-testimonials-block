![Testimonials Block](.wordpress-org/banner-1544x500.png)

# Testimonials Block

A WordPress plugin with 40 blocks for testimonials, reviews, ratings and social proof, built for the block editor.

[Product page](https://bplugins.com/products/b-testimonials-block/) | [Demo](https://bblockswp.com/demo/testimonials-all-demos/) | [Support](https://bplugins.com/support/)

Features, FAQ, external services and the changelog are in [readme.txt](readme.txt).

## Requirements

* WordPress 6.5 or later
* PHP 7.4 or later
* Node.js 18 or later, to build from source

## Build

The source imports shared components from [bpl-tools](https://github.com/bPlugins/bpl-tools) (version 3.2.1, commit `0d99103`), which has to sit next to the plugin folder:

```bash
git clone https://github.com/bPlugins/b-testimonials-block.git
git clone https://github.com/bPlugins/bpl-tools.git
git -C bpl-tools checkout 0d99103
cd b-testimonials-block
npm ci
npm run build
```

`bpl-tools` needs no install of its own.

## Development

| Command | What it does |
| --- | --- |
| `npm start` | Builds and watches for changes |
| `npm run build` | Production build into `build/` |
| `npm run i18n-pot` | Regenerates the translation template. Run it after a production build |

To package a release on Windows, run a clean production build and then:

```powershell
powershell -ExecutionPolicy Bypass -File tools\make-zip.ps1
```

## Folders

* `src/` block, dashboard and shared source
* `includes/` PHP
* `assets/` fonts, images and other static files
* `languages/` translation files

## License

[GPL-3.0-or-later](https://www.gnu.org/licenses/gpl-3.0.html)
