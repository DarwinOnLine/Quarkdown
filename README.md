# Quarkdown

Zero-dependency Markdown SPA blog engine for GitHub Pages.

**Quarkdown** turns a folder of Markdown files into a fully-featured single-page blog — no build step, no bundler, no framework. Just HTML, JS, and your words.

## Features

- **SPA routing** — History API with async race-condition protection
- **Markdown rendering** — via [marked.js](https://marked.js.org/) (CDN)
- **Syntax highlighting** — via [highlight.js](https://highlightjs.org/) with optional line numbers
- **i18n** — multi-language support with auto-detection and language switcher
- **Blog engine** — post index, pagination with ellipsis, tags
- **Static pages** — standalone Markdown pages (`/{lang}/{slug}`) with nav integration, SEO meta, and custom rendering
- **Tag pages** — filterable `/blog/tag/{tag}` routes with pagination, post counts, and `/blog/tags` index page
- **Client-side search** — full-text search overlay (title, description, tags, content) with `Ctrl+K` / `Cmd+K` shortcut
- **Reading time** — estimated reading time displayed on posts
- **Table of contents** — floating sidebar TOC generated from h2/h3 headings, with scroll spy and click-outside-to-close
- **Lazy loading** — automatic `loading="lazy"` on images, except the hero (LCP candidate), which gets `fetchpriority="high"`
- **Mobile navigation** — under 600px, nav links collapse behind a burger button (disclosure pattern, closes on Escape, outside click and navigation)
- **Light/Dark/System theme** — three-way toggle with OS detection and localStorage persistence
- **Canonical URLs** — dynamic `<link rel="canonical">` on every page
- **Open Graph builder** — static OG meta pages for GitHub Pages social sharing (including tag pages)
- **RSS feed builder** — generates RSS 2.0 feeds for each language
- **Sitemap builder** — generates `sitemap.xml` with smart lastmod dates (per-post and per-tag)
- **Embedded scripts** — execute `<script>` tags inside Markdown posts
- **Starfield 404** — interactive canvas animation with warp speed effect
- **Cursor dot** — decorative mouse-following dot (optional)
- **Analytics** — provider-agnostic page view tracking (Umami, Plausible, Fathom, Google Analytics, or custom)
- **Comments** — optional [giscus](https://giscus.app) widget on posts (GitHub Discussions), off by default
- **Theming** — CSS custom properties for easy customization
- **Accessibility** — ARIA labels, roles and states on all interactive elements, `<main>` landmark, `<html lang>` kept in sync with the active language, WCAG AA contrast on the default theme
- **Performance** — no render-blocking third-party CSS, parallel font/CDN loading with `preconnect`, `defer` on all script dependencies
- **Zero build step** — works directly from a static file server

## Prerequisites

- **Node.js** (recommended) — to run the local dev server and build tools (OG builder, RSS builder)
- **Python 3** (optional) — alternative dev server if you can't install Node.js

## Quick Start

```bash
# Clone the repo
git clone https://github.com/DarwinOnLine/quarkdown.git my-blog
cd my-blog

# Copy the template as your site root
cp -r template/* .

# Install the pre-commit hook (rebuilds OG pages automatically)
cp hooks/pre-commit .git/hooks/pre-commit

# Start the dev server (default: port 8080)
npx http-server

# Or specify a custom port
npx http-server -p 3000
```

**Alternative (Python):** If you can't or don't want to install Node.js:

```bash
# Start the dev server (default: port 8000)
python3 server.py

# Or specify a custom port
python3 server.py 3000
```

## Configuration

```javascript
import { Quarkdown } from './src/quarkdown.js';

const app = new Quarkdown({
  // Required
  siteName: 'My Blog',
  baseUrl: 'https://username.github.io',

  // Content
  languages: ['en', 'fr'],        // Supported languages
  defaultLanguage: 'en',          // Fallback language
  postsDir: 'posts',              // Posts directory
  homeFile: 'home-{lang}.md',     // Home page Markdown file pattern
  postsPerPage: 10,               // Posts per page
  pagesDir: 'pages',              // Static pages directory
  pages: {                        // Static pages (optional — see Static Pages section)
    about: {
      meta: {
        en: { title: 'About', description: 'About me', navLabel: 'About' },
        fr: { title: 'À propos', description: 'À propos de moi', navLabel: 'À propos' },
      },
    },
  },

  // Features
  cursorDot: true,                // Mouse-following dot
  starfield404: true,             // Starfield 404 page
  feedFileName: 'feed.xml',       // RSS feed (set to null to disable)
  externalLinksNewTab: true,      // Open external links in new tab
  toc: true,                      // Table of contents on posts (default: true)
  search: true,                   // Client-side search (default: true)
  themeToggle: true,              // Light/dark/system toggle (default: false)

  // Meta
  defaultImage: 'assets/images/default-og.png',

  // i18n
  translations: {
    en: {
      nav: { home: 'Home', blog: 'Blog', menu: 'Menu' },
      blog: {
        title: 'Blog', noPosts: 'No posts yet.',
        readingTime: '{min} min read',
        toc: 'Table of contents',
        tagTitle: 'Tag: {tag}',
        allTags: 'Tags',
      },
      pagination: { previous: 'Previous', next: 'Next' },
      date: { locale: 'en-US' },
      search: { placeholder: 'Search articles...', noResults: 'No results found.' },
    },
    fr: {
      nav: { home: 'Accueil', blog: 'Blog', menu: 'Menu' },
      blog: {
        title: 'Blog', noPosts: 'Aucun article.',
        readingTime: '{min} min de lecture',
        toc: 'Sommaire',
        tagTitle: 'Tag : {tag}',
        allTags: 'Tags',
      },
      pagination: { previous: 'Précédent', next: 'Suivant' },
      date: { locale: 'fr-FR' },
      search: { placeholder: 'Rechercher...', noResults: 'Aucun résultat.' },
    },
  },

  // Analytics (optional — see Analytics section below)
  analytics: {
    provider: 'umami',
    websiteId: 'your-website-id',
  },

  // Comments (optional — see Comments section below)
  comments: {
    repo: 'username/username.github.io',
    repoId: 'R_xxxxxxxxxx',
    category: 'Announcements',
    categoryId: 'DIC_xxxxxxxxxxxxxxxx',
  },

  // Custom renderers (optional)
  renderHome: (html, ctx) => `<div>...</div>`,
  renderBlog: (data, ctx) => `<div>...</div>`,
  renderPost: (html, post, ctx, { readingTime }) => `<div>...</div>`,
  renderPage: (html, page, ctx) => `<div>...</div>`,
  renderTag: (data, tag, ctx) => `<div>...</div>`,
  render404: (ctx) => `<div>...</div>`,
});

app.start();
```

## Content Structure

```
your-site/
├── index.html              # Main HTML shell
├── 404.html                # GitHub Pages 404 fallback
├── home-en.md              # Home page content (per language)
├── home-fr.md
├── posts/
│   ├── en/
│   │   ├── index.json      # Post index
│   │   └── my-post.md      # Post content
│   └── fr/
│       ├── index.json
│       └── mon-article.md
├── pages/                  # Static pages (optional)
│   ├── about-en.md
│   └── about-fr.md
└── src/                    # Quarkdown source
```

## Post Index Format

`posts/{lang}/index.json`:

```json
[
  {
    "slug": "my-first-post",
    "title": "My First Post",
    "date": "2026-02-17",
    "description": "A short description for the listing.",
    "tags": ["Tech", "Tutorial"],
    "image": "assets/images/posts/my-first-post/cover.jpg",
    "i18nSlugs": { "fr": "mon-premier-article" }
  }
]
```

## Static Pages

Beyond the home page and blog, Quarkdown can serve standalone Markdown pages (about, resume, contact...).
Declare them in the `pages` config object, keyed by slug:

```javascript
pages: {
  about: {
    file: 'pages/about-{lang}.md',  // Optional — default: '<pagesDir>/<slug>-{lang}.md'
    nav: true,                      // Optional — include in default navs (default: true)
    meta: {
      en: { title: 'About', description: 'About me', image: 'assets/images/about-og.png', navLabel: 'About' },
      fr: { title: 'À propos', description: 'À propos de moi', navLabel: 'À propos' },
    },
  },
},
```

Each page is served at `/{lang}/{slug}` (e.g. `/en/about`). Content lives in one Markdown file per
language following the `{slug}-{lang}.md` convention. Raw HTML in the Markdown is preserved, and
`<script>` tags are executed, so pages can embed interactive content.

- **Navigation** — pages appear automatically in the default navs. Labels resolve from `meta.{lang}.navLabel`,
  then the `nav.{slug}` translation key, then the slug itself. Set `nav: false` to keep a page out of the navs.
- **Custom rendering** — provide a `renderPage(html, page, ctx)` renderer for full layout control;
  `page` contains the slug plus the current language's `meta` entry. `ctx.pagesNav(currentSlug)` builds
  the page links for custom navs.
- **SEO** — `meta` feeds the document title, OG tags ([OG builder](#open-graph-builder)) and the
  [sitemap](#sitemap-builder). Add `pages` to your builder configs (`quarkdown.json` or build scripts).

## Adding a Language

To add a new language (e.g. Spanish `es`):

1. **Create content** — `home-es.md` and `posts/es/index.json` (+ translated posts)
2. **Link translations** — In each post's `index.json`, use `i18nSlugs` to map each translated language to its slug:
   ```json
   { "slug": "my-post", "i18nSlugs": { "fr": "mon-article", "es": "mi-articulo" } }
   ```
3. **Register the language** in your Quarkdown config (`index.html`):
   ```javascript
   languages: ['en', 'fr', 'es'],
   translations: {
       // ...existing...
       es: {
           nav: { home: 'Inicio', blog: 'Blog', menu: 'Menú' },
           blog: { title: 'Blog', noPosts: 'No hay artículos.', readMore: 'Leer más' },
           pagination: { previous: 'Anterior', next: 'Siguiente' },
           date: { locale: 'es-ES' },
       },
   },
   ```
4. **Update `quarkdown.json`** — add `"es"` to the `languages` array
5. **Rebuild OG pages** — `node build-og.js` (or let the pre-commit hook handle it)

The pre-commit hook detects languages automatically from `posts/*/index.json`, so no hook update is needed.

## Theming

Override CSS custom properties to customize the look:

```css
:root {
  --qd-bg: #0a0a0a;
  --qd-text: #e0e0e0;
  --qd-accent: #00ff88;
  --qd-heading: #ffffff;
  --qd-muted: #666;
  --qd-border: #1a1a1a;
  --qd-code-bg: #050505;
  --qd-font: 'Inter', sans-serif;
  --qd-font-mono: 'Fira Code', monospace;
  --qd-max-width: 800px;
}
```

### Web fonts

`themes/default.css` deliberately does **not** `@import` its Google Fonts: a
remote `@import` is only discovered once the stylesheet has been parsed, which
serializes the requests (`styles.css` -> `default.css` -> `fonts.googleapis.com`
-> `fonts.gstatic.com`). Link them from `<head>` instead so they download in
parallel:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&family=JetBrains+Mono:wght@400;700&display=swap" />
```

> **Upgrading:** if you were relying on the old `@import`, add those three
> lines to your `index.html` and `404.html`, plus `stylesheets` and
> `preconnect` in `quarkdown.json` so the generated OG pages match.

### Syntax highlighting theme

The highlight.js stylesheet is vendored as `themes/highlight-github-dark.css`
rather than loaded from a CDN: a third-party stylesheet is render-blocking and
costs a full DNS + TLS handshake before the first paint, for ~1.3 kB.

> **Upgrading (breaking):** `buildOGPages`'s `hljsTheme` default changed from the
> cdnjs URL to `themes/highlight-github-dark.css`. If you generate OG pages
> without setting `hljsTheme` and have not copied `themes/` into your site root,
> the generated pages will 404 on that stylesheet and silently lose syntax
> highlighting. Either copy `themes/highlight-github-dark.css` alongside your
> theme, or set `hljsTheme` back to the CDN URL in `quarkdown.json`.

## Open Graph Builder

Generate static HTML files with proper OG meta tags for social sharing on GitHub Pages:

```bash
node build-og.js
```

These generated pages are what search engines, crawlers and site analyzers
actually fetch on deep URLs, so they carry the same `<html lang>`, `<main>`,
`preconnect` hints and `defer`ed scripts as the shell. Relevant
`quarkdown.json` keys:

```json
{
  "stylesheetPath": "themes/default.css",
  "hljsTheme": "themes/highlight-github-dark.css",
  "stylesheets": ["https://fonts.googleapis.com/css2?family=..."],
  "preconnect": ["https://fonts.googleapis.com", "https://fonts.gstatic.com"],
  "scripts": ["https://cdn.jsdelivr.net/npm/marked/marked.min.js", "init.js"]
}
```

`scripts` entries are emitted with `defer`. Deferred scripts still execute in
document order, so a bootstrap script listed last keeps seeing `marked` and
`hljs` — but it must be listed *after* its dependencies.

## RSS Feed Builder

Generate RSS 2.0 feeds for each language from your posts index:

```bash
node build-rss.js
```

## Sitemap Builder

Generate a single `sitemap.xml` with all URLs (home, blog, posts, tag pages) for all languages:

```bash
node build-sitemap.js
```

Add a sitemap link to your `index.html` `<head>`:

```html
<link rel="sitemap" type="application/xml" href="/sitemap.xml" />
```

Both OG and RSS scripts read their configuration from `quarkdown.json`. This generates `{lang}/feed.xml` for each language (e.g. `en/feed.xml`, `fr/feed.xml`).

`siteName` and `siteDescription` support per-language values:

```json
{
  "siteName": { "en": "My Blog", "fr": "Mon Blog" },
  "siteDescription": { "en": "A personal blog", "fr": "Un blog personnel" }
}
```

### Add RSS link to your HTML

Add these links in your `index.html` `<head>` section:

```html
<link rel="alternate" type="application/rss+xml" title="Blog RSS (EN)" href="/en/feed.xml" />
<link rel="alternate" type="application/rss+xml" title="Blog RSS (FR)" href="/fr/feed.xml" />
```

## Git Hook (recommended)

A pre-commit hook is provided to automatically rebuild OG pages and RSS feeds before each commit:

```bash
cp hooks/pre-commit .git/hooks/pre-commit
```

This ensures OG pages, RSS feeds, and sitemap always stay in sync with your post index.

`build-og.js`, `build-rss.js`, and `build-sitemap.js` are included in the template and copied during setup.

## Docker

A public Docker image is available for those who prefer containerized deployment.

### Quick Start (demo)

```bash
docker run -d -p 8080:80 ghcr.io/darwinonline/quarkdown:latest
```

Then open http://localhost:8080

### With Your Own Content

Mount your site folder — the Quarkdown engine (`src/`, `themes/`) is injected automatically:

```bash
docker run -d -p 8080:80 \
  -v $(pwd)/my-site:/usr/share/nginx/html:ro \
  ghcr.io/darwinonline/quarkdown:latest
```

Your `my-site/` folder should contain:
```
my-site/
├── index.html       # Your Quarkdown config
├── 404.html
├── home-en.md       # Home page(s)
└── posts/           # Your articles
    └── en/
        ├── index.json
        └── *.md
```

### Docker Compose

```bash
curl -O https://raw.githubusercontent.com/DarwinOnLine/quarkdown/main/docker/docker-compose.yml
# Edit the volume path, then:
docker compose up -d
```

## Analytics

Quarkdown includes built-in, provider-agnostic analytics with automatic SPA page view tracking. Page views are tracked on every route change.

Add the `analytics` object to your Quarkdown config:

### Umami

Open source, privacy-friendly, GDPR-compliant. Free cloud tier or self-hostable.

```javascript
analytics: {
  provider: 'umami',
  websiteId: 'your-website-id',
  // src: 'https://your-instance.com/script.js',  // optional, defaults to Umami Cloud
}
```

### Plausible

Lightweight (~1KB), no cookies, GDPR-friendly. Open source, self-hostable.

```javascript
analytics: {
  provider: 'plausible',
  domain: 'yourdomain.com',
  // src: 'https://your-instance.com/js/script.js',  // optional, defaults to Plausible Cloud
}
```

### Fathom

Privacy-first, no cookies, GDPR-compliant without cookie banner.

```javascript
analytics: {
  provider: 'fathom',
  siteId: 'YOUR_SITE_ID',
}
```

### Fairlytics

Free, open source, no cookies, GDPR-compliant, hosted in France. SPA navigation is tracked automatically via MutationObserver.

> **Note:** Fairlytics is a small niche project — fewer integrations, no event/goal tracking, and a smaller community compared to Plausible or Umami. Best suited for simple page view analytics on personal sites or blogs.

```javascript
analytics: {
  provider: 'fairlytics',
  siteKey: 'your-site-key',
}
```

### Google Analytics 4

```javascript
analytics: {
  provider: 'gtag',
  measurementId: 'G-XXXXXXXXXX',
}
```

### Custom Provider

Bring your own tracking function:

```javascript
analytics: {
  provider: 'custom',
  trackPageView: (url) => {
    // your tracking logic here
  },
}
```

### Disabling Analytics

Remove the `analytics` key from your config, or don't include it.

## Comments

Comments are **off by default**. When enabled, every post ends with a [giscus](https://giscus.app) widget: comments are stored in the **GitHub Discussions** of a repository you own, with no server or database to run.

> **Readers need a GitHub account to comment.** giscus posts with the reader's own GitHub identity, so there is no email-only or anonymous mode. Until a reader signs in, a short note says so above the widget.

### Enabling comments

1. **Use a public repository.** The blog repository itself is the simplest choice.
2. **Enable Discussions** on it: *Settings → General → Features → Discussions*, or `gh repo edit owner/repo --enable-discussions`.
3. **Install the giscus app** at [github.com/apps/giscus](https://github.com/apps/giscus) and grant it **only** this repository.
4. **Choose a category.** Prefer an *Announcement*-type category, such as the default `Announcements`: only maintainers and giscus can open threads there, so readers cannot start stray discussions.
5. **Get the IDs.** Fill in the form at [giscus.app](https://giscus.app) and copy `data-repo-id` and `data-category-id`. You can also query them with the GitHub CLI:

   ```bash
   gh api graphql -f query='{ repository(owner: "owner", name: "repo") {
     id discussionCategories(first: 20) { nodes { id name } } } }'
   ```

6. **Add the `comments` block** to your Quarkdown config:

   ```javascript
   comments: {
     repo: 'owner/repo',                  // required
     repoId: 'R_xxxxxxxxxx',              // required
     category: 'Announcements',           // required
     categoryId: 'DIC_xxxxxxxxxxxxxxxx',  // required
     // themes: { light: 'light', dark: 'transparent_dark' },  // giscus theme per site theme
     // inputPosition: 'top',             // or 'bottom'
     // reactions: true,                  // reactions on the post itself
   }
   ```

7. **Check it works.** `curl -s "https://giscus.app/api/discussions/categories?repo=owner/repo"` should list your categories. The error `giscus is not installed on this repository` means step 3 is missing.

If a required key is missing, comments stay off and a warning is logged in the browser console.

### Behaviour

- **One thread per post and language.** The thread key is `{lang}/{slug}`, matched in giscus strict mode (by hash, not by fuzzy title search). Renaming a slug detaches its thread.
- **The widget follows the theme toggle** (light/dark/system), without reloading.
- **The widget speaks the page language** (`data-lang`). giscus supports [about 35 locales](https://github.com/giscus/giscus/tree/main/locales).
- **Only the default post template** renders the comments section. With a custom `renderPost`, add `<div class="giscus"></div>` to your markup and the widget is mounted in it.

### Translations

Defaults are in English. Override them per language:

```javascript
translations: {
  fr: {
    blog: {
      comments: 'Commentaires',
      commentsNote: 'Pour commenter, il faut un compte GitHub.',
    },
  },
}
```

### Disabling comments

Remove the `comments` key from your config. Existing discussions stay on GitHub.

## Architecture

| Module | Role |
|--------|------|
| `quarkdown.js` | Main orchestrator |
| `router.js` | SPA routing (History API) |
| `i18n.js` | Internationalization |
| `content.js` | Markdown loading, parsing, code highlighting |
| `blog.js` | Post index, pagination |
| `meta.js` | OG/Twitter meta tag management |
| `analytics.js` | Provider-agnostic page view tracking |
| `comments.js` | Optional giscus comments widget |
| `effects.js` | Cursor dot, starfield 404 |
| `search.js` | Client-side search engine |
| `og-builder.js` | Static OG page generator (Node.js) |
| `rss-builder.js` | RSS 2.0 feed generator (Node.js) |
| `sitemap-builder.js` | Sitemap XML generator (Node.js) |

## License

MIT
