#!/usr/bin/env node

// Open Graph static page builder for GitHub Pages
// Generates index.html files with proper OG meta tags for each route
//
// Usage: node og-builder.js --config quarkdown.json
// Or import and use programmatically

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * @param {Object} config
 * @param {string} config.baseUrl - Absolute URL (e.g. https://example.github.io)
 * @param {string} config.siteName - Site name
 * @param {string[]} config.languages - Language codes
 * @param {string} config.postsDir - Posts directory relative to rootDir
 * @param {string} config.defaultImage - Default OG image relative to baseUrl
 * @param {string} config.rootDir - Root directory for reading/writing
 * @param {string} [config.stylesheetPath] - CSS path (default: 'styles.css')
 * @param {string} [config.hljsTheme] - Highlight.js theme URL or local path
 * @param {string[]} [config.stylesheets] - Extra stylesheets (web fonts...), linked
 *   from <head> so they download in parallel instead of behind a CSS @import
 * @param {string[]} [config.preconnect] - Origins to preconnect (crossorigin is
 *   added automatically for font hosts)
 * @param {string[]} [config.scripts] - Script tags to include (emitted with defer,
 *   which keeps document order while unblocking the parser)
 * @param {Object} [config.pages] - Static pages keyed by slug: { meta?: { [lang]: { title, description, image } } }
 */
function resolveI18n(value, lang) {
  if (typeof value === 'object' && value !== null) return value[lang] || Object.values(value)[0];
  return value;
}

export function buildOGPages(config) {
  const {
    baseUrl,
    siteName,
    languages,
    postsDir = 'posts',
    defaultImage = '',
    rootDir,
    stylesheetPath = 'styles.css',
    hljsTheme = 'themes/highlight-github-dark.css',
    stylesheets = [],
    preconnect = [],
    scripts = [],
    pages = null,
  } = config;

  const defaultImg = defaultImage ? `${baseUrl}/${defaultImage}` : '';

  function spaPage({ ogType, title, description, image, url, lang }) {
    // defer on every dependency: the parser is not blocked, and deferred
    // scripts still run in document order, so init.js keeps seeing marked/hljs.
    const scriptTags = scripts.map(s => `        <script src="${s}" defer></script>`).join('\n');
    const preconnectTags = preconnect
      .map(origin => `        <link rel="preconnect" href="${origin}"${/fonts\.gstatic\.com/.test(origin) ? ' crossorigin' : ''} />`)
      .join('\n');
    const extraStyles = stylesheets
      .map(href => `        <link rel="stylesheet" href="${href}" />`)
      .join('\n');
    return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" xmlns="http://www.w3.org/1999/xhtml">
    <head>
        <base href="/" />
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${[preconnectTags, extraStyles].filter(Boolean).map(b => b + '\n').join('')}        <link rel="stylesheet" type="text/css" media="all" href="${stylesheetPath}" />
${hljsTheme ? `        <link rel="stylesheet" href="${hljsTheme}" />` : ''}
        <title>${escapeHtml(title)}</title>
        <!-- Open Graph -->
        <meta property="og:type" content="${ogType}" />
        <meta property="og:title" content="${escapeHtml(title)}" />
        <meta property="og:description" content="${escapeHtml(description)}" />
        <meta property="og:image" content="${escapeHtml(image)}" />
        <meta property="og:url" content="${escapeHtml(url)}" />
        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="${escapeHtml(title)}" />
        <meta name="twitter:description" content="${escapeHtml(description)}" />
        <meta name="twitter:image" content="${escapeHtml(image)}" />
    </head>
    <body>
        <main id="content"></main>
${scriptTags}
    </body>
</html>`;
  }

  function writeOGFile(filePath, content) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content, 'utf-8');
    console.log(`  Generated: ${filePath}`);
  }

  for (const lang of languages) {
    const indexPath = join(rootDir, postsDir, lang, 'index.json');
    const posts = JSON.parse(readFileSync(indexPath, 'utf-8'));
    const langSiteName = resolveI18n(siteName, lang);

    // Lang root
    writeOGFile(join(rootDir, lang, 'index.html'), spaPage({
      ogType: 'website',
      title: langSiteName,
      description: langSiteName,
      image: defaultImg,
      url: `${baseUrl}/${lang}`,
      lang,
    }));

    // Blog listing
    writeOGFile(join(rootDir, lang, 'blog', 'index.html'), spaPage({
      ogType: 'website',
      title: `Blog - ${langSiteName}`,
      description: 'Blog',
      image: defaultImg,
      url: `${baseUrl}/${lang}/blog`,
      lang,
    }));

    // Article pages
    const tags = new Set();
    for (const post of posts) {
      writeOGFile(
        join(rootDir, lang, 'blog', post.slug, 'index.html'),
        spaPage({
          ogType: 'article',
          title: `${post.title} - ${langSiteName}`,
          description: post.description,
          image: post.image ? `${baseUrl}/${post.image}` : defaultImg,
          url: `${baseUrl}/${lang}/blog/${post.slug}`,
          lang,
        })
      );
      (post.tags || []).forEach(tag => tags.add(tag));
    }

    // Static pages
    for (const [slug, page] of Object.entries(pages || {})) {
      const meta = page.meta?.[lang] || {};
      writeOGFile(join(rootDir, lang, slug, 'index.html'), spaPage({
        ogType: 'website',
        title: meta.title ? `${meta.title} - ${langSiteName}` : langSiteName,
        description: meta.description || langSiteName,
        image: meta.image ? `${baseUrl}/${meta.image}` : defaultImg,
        url: `${baseUrl}/${lang}/${slug}`,
        lang,
      }));
    }

    // Tag pages
    for (const tag of tags) {
      writeOGFile(
        join(rootDir, lang, 'blog', 'tag', encodeURIComponent(tag), 'index.html'),
        spaPage({
          ogType: 'website',
          title: `Tag: ${tag} - ${langSiteName}`,
          description: `Posts tagged "${tag}"`,
          image: defaultImg,
          url: `${baseUrl}/${lang}/blog/tag/${encodeURIComponent(tag)}`,
          lang,
        })
      );
    }
  }

  console.log('\nOG pages built successfully.');
}

// CLI mode
const args = process.argv.slice(2);
if (args.includes('--config')) {
  const configPath = args[args.indexOf('--config') + 1];
  if (!configPath) {
    console.error('Usage: node og-builder.js --config <path-to-config.json>');
    process.exit(1);
  }
  const config = JSON.parse(readFileSync(configPath, 'utf-8'));
  if (!config.rootDir) config.rootDir = dirname(configPath);
  buildOGPages(config);
}
