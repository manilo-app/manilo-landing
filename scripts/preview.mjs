// Writes self-contained copies of built pages for reading on a phone: local CSS and small images inlined, scripts dropped, links absolute.
// Usage: node scripts/preview.mjs <dist dir> <out dir> <page.html>...
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, posix } from 'node:path';

const SITE = 'https://manilo.app';
const MAX_INLINE = 400 * 1024;
const TYPES = {
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

const [dist, out, ...pages] = process.argv.slice(2);
if (!dist || !out || pages.length === 0) {
  console.error('usage: preview.mjs <dist dir> <out dir> <page.html>...');
  process.exit(2);
}

const localFile = (path) => join(dist, decodeURIComponent(path.split(/[?#]/)[0]));

// A small local file becomes a data URI; anything else points at the live site.
function embed(path) {
  const file = localFile(path);
  const type = TYPES[extname(file).toLowerCase()];
  if (type && existsSync(file) && statSync(file).size <= MAX_INLINE) {
    return `data:${type};base64,${readFileSync(file).toString('base64')}`;
  }
  return SITE + path;
}

function inlineStylesheet(href) {
  const base = posix.dirname(href);
  const css = readFileSync(localFile(href), 'utf8').replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (whole, _, url) => {
    if (/^(data:|https?:|#)/.test(url)) return whole;
    return `url("${embed(url.startsWith('/') ? url : posix.join(base, url))}")`;
  });
  return `<style>\n${css}\n</style>`;
}

mkdirSync(out, { recursive: true });
for (const page of pages) {
  let html = readFileSync(join(dist, page), 'utf8')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi, (tag) => {
      const href = /\bhref="([^"]+)"/.exec(tag)?.[1] ?? '';
      return href.startsWith('/') && !href.startsWith('//') ? inlineStylesheet(href) : tag;
    })
    .replace(/<(img|source|link)\b[^>]*>/gi, (tag) =>
      tag.replace(/\b(src|href)="(\/(?!\/)[^"]*\.(?:svg|png|jpe?g|webp|gif|avif|ico))"/gi, (_, attr, path) => `${attr}="${embed(path)}"`),
    )
    .replace(/\b(href|src|srcset|poster|action)="\/(?!\/)/g, `$1="${SITE}/`);
  const name = page.replace(/\.html$/, '').replace(/\//g, '-') + '.html';
  writeFileSync(join(out, name), html);
  console.log(join(out, name));
}
