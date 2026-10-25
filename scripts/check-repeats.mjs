// Fails when a run of RUN or more words appears on two English pages of the built site. Usage: node check-repeats.mjs <dist dir> [--report-only]
import { readFileSync } from 'node:fs';
import { englishPages } from './pages.mjs';

const RUN = 15;
const SHOWN = 25;
// Lists repeat the summaries of other pages by design; legal pages restate the Support promises word for word on purpose.
const UNCHECKED = new Set(['privacy', 'terms', '404', 'guides', 'help', 'import']);
// A <dt> quotes an on-screen message, which every page that explains it repeats word for word.
const SKIPPED_TAGS = new Set(['script', 'style', 'svg', 'template', 'noscript', 'header', 'footer', 'nav', 'aside', 'dt']);
const CHROME_CLASSES = new Set(['related', 'pager', 'guide-cta', 'breadcrumb', 'article-meta', 'help-home']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: ' ', ndash: ' ', hellip: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };

const root = process.argv[2];
const reportOnly = process.argv.includes('--report-only');
if (!root) {
  console.error('usage: check-repeats.mjs <dist dir> [--report-only]');
  process.exit(2);
}

function visibleText(html) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html) ?? /<body\b[^>]*>([\s\S]*)<\/body>/.exec(html);
  if (!main) return '';
  let text = '';
  let last = 0;
  let skipping = null;
  let depth = 0;
  for (const tag of main[1].matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/gi)) {
    const [, closing, name, attributes] = tag;
    const lower = name.toLowerCase();
    if (!skipping) text += main[1].slice(last, tag.index) + ' ';
    last = tag.index + tag[0].length;
    if (VOID.has(lower) || attributes.endsWith('/')) continue;
    if (skipping) {
      if (lower !== skipping) continue;
      depth += closing ? -1 : 1;
      if (depth === 0) skipping = null;
    } else if (!closing) {
      const classes = /\bclass="([^"]*)"/.exec(attributes)?.[1].split(/\s+/) ?? [];
      if (SKIPPED_TAGS.has(lower) || classes.some((name) => CHROME_CLASSES.has(name))) {
        skipping = lower;
        depth = 1;
      }
    }
  }
  return text + (skipping ? '' : main[1].slice(last));
}

function words(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole)
    .toLowerCase()
    .replace(/[‘’ʼ'`]/g, '')
    .replace(/[‐-―−]/g, ' ')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const pages = new Map();
for (const { file, route } of englishPages(root)) {
  if (UNCHECKED.has(route)) continue;
  pages.set('/' + route, words(visibleText(readFileSync(file, 'utf8'))));
}

const grams = new Map();
for (const [url, list] of pages) {
  for (let i = 0; i + RUN <= list.length; i++) {
    const key = list.slice(i, i + RUN).join(' ');
    if (!grams.has(key)) grams.set(key, []);
    grams.get(key).push([url, i]);
  }
}

const matches = new Map();
for (const places of grams.values()) {
  for (let a = 0; a < places.length; a++) {
    for (let b = a + 1; b < places.length; b++) {
      const [first, second] = places[a][0] < places[b][0] ? [places[a], places[b]] : [places[b], places[a]];
      if (first[0] === second[0]) continue;
      const pair = `${first[0]}\n${second[0]}`;
      if (!matches.has(pair)) matches.set(pair, []);
      matches.get(pair).push([first[1], second[1]]);
    }
  }
}

const offences = [];
for (const [pair, found] of matches) {
  const [left, right] = pair.split('\n');
  found.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const passages = [];
  const open = new Map();
  for (const [i, j] of found) {
    const run = open.get(i - 1 - (j - 1) + ':' + (i - 1));
    if (run) {
      run.length++;
      open.delete(i - j + ':' + (i - 1));
      open.set(i - j + ':' + i, run);
    } else {
      const fresh = { start: i, length: RUN };
      passages.push(fresh);
      open.set(i - j + ':' + i, fresh);
    }
  }
  const text = passages.map(({ start, length }) => {
    const passage = pages.get(left).slice(start, start + length);
    return { length, text: passage.slice(0, SHOWN).join(' ') + (length > SHOWN ? ' ...' : '') };
  });
  offences.push({ left, right, passages: text.sort((x, y) => y.length - x.length) });
}

offences.sort((x, y) => y.passages.length - x.passages.length || x.left.localeCompare(y.left));
for (const { left, right, passages } of offences) {
  console.error(`${left}  <->  ${right}  (${passages.length} passage${passages.length === 1 ? '' : 's'})`);
  for (const { length, text } of passages) console.error(`  ${length} words: ${text}`);
}
if (offences.length > 0) {
  console.error(`${offences.length} page pairs share a passage of ${RUN} or more words (${pages.size} pages compared)`);
  process.exit(reportOnly ? 0 : 1);
}
console.log(`No passage of ${RUN} or more words repeats across ${pages.size} pages`);
