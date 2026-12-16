# Yuhang Xie — Personal Academic Homepage

Source repository for Yuhang Xie's personal academic homepage, deployed on GitHub Pages at [https://xieeix-code.github.io/](https://xieeix-code.github.io/).

The site is built with pure static **HTML + CSS + Vanilla JavaScript (ES Modules)** with no build step. `.nojekyll` disables Jekyll processing, and pushes to `master` deploy automatically via GitHub Actions.

## Features

- **Dual Appearance Modes**: Switch between `Minimal` (clean editorial layout) and `Liquid` (WebGL2 radial-refraction glass) via click or horizontal drag. `Liquid` styles all 18 core modules across Light and Dark themes (profile card, intro, research summary, publications, projects, and honor items), paired with `SweepPage` circular wave theme transitions and draggable `GlassTabs` segmented controls. Environments without WebGL2 fall back automatically to CSS frosted glass.
- **Bilingual Toggle**: Defaults to English with click-or-drag switching between `English` and `中文`.
- **Publication Interactions**: `Detail` supports hover Top-Layer frosted-glass previews and click-to-pin inline expansion. Clicking a publication poster opens a centered lightbox supporting `Ctrl + wheel` zoom and drag-panning.
- **Client-Side Search & Scroll Progress**: Searches the active language in-page, jumps to and highlights matches, and expands collapsed abstracts automatically.

## Directory Structure

| Path | Description |
| --- | --- |
| `index.html` | Page markup, biography, publications, projects, honors, bilingual copy, and asset cache-busting query strings (`?v=`) |
| `assets/css/` | `style.css` (base & Minimal), `appearance.css` (segmented controls & search), `liquid.css` (Liquid theme & popovers), `theme-transition.css` (Minimal theme transitions) |
| `assets/js/` | `theme.js`, `appearance.js`, `intro-language.js`, `publication-details.js`, `poster-lightbox.js`, `site-search.js`, `scroll-progress.js`, `site-meta.js`, `liquid-glass-cards.js`, `liquid-glass-engine.js` |
| `images/` | Avatar, `favicon.svg`, publication poster thumbnails, and `themes/` wallpapers |
| `files/` | CV PDF, publication PDFs, and poster PDFs |
| `tests/` | 8 zero-dependency Node.js unit test suites (`*.test.cjs`) |
| `.github/workflows/deploy.yml` | GitHub Actions workflow deploying `master` to GitHub Pages |

## Common Maintenance Tasks

- **Update content & links**: Edit `index.html` (profile details, bio, publications, projects, honors, email).
- **Tune Liquid glass optics & sweep**: Edit `CARD_CONFIG` (Light), `DARK_CARD_CONFIG` (Dark), and `SWEEP_CONFIG` in `assets/js/liquid-glass-cards.js`.
- **Adjust poster lightbox max zoom**: Edit `MAX_SCALE` in `assets/js/poster-lightbox.js`.
- **Bust browser caches before release**: Bump the `?v=` query strings in `index.html` for any modified CSS or JS files.

## Local Preview & Testing

### 1. Run Unit Tests (Node.js 18+)

Windows PowerShell:

```powershell
Get-ChildItem tests\*.test.cjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
```

macOS / Linux:

```bash
for f in tests/*.test.cjs; do node "$f" || exit 1; done
```

### 2. Local Static Preview

Serve the repository root over HTTP (required for ES Modules) and open `http://127.0.0.1:4179/`:

```bash
python -m http.server 4179
```

## License & Credits

- Released under the MIT License; see `LICENSE`.
- Layout structure inspired by [academicpages](https://github.com/academicpages/academicpages.github.io); standalone WebGL2 glass and sweep renderer extracted from `@thegw/liquidglass-vue@0.5.3` (MIT).
