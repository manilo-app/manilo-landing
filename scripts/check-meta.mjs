// Fails when an English page breaks the title, description, H1, canonical or JSON-LD rules. Usage: node check-meta.mjs <dist dir>
import { readFileSync } from 'node:fs';
import { englishPages } from './pages.mjs';

const root = process.argv[2];
if (!root) {
  console.error('usage: check-meta.mjs <dist dir>');
  process.exit(2);
}

const failures = [];
const pages = englishPages(root);
for (const { file, route, url } of pages) {
  const html = readFileSync(file, 'utf8');
  if (/<meta\b[^>]*name="robots"[^>]*noindex/i.test(html)) continue;
  const fail = (message) => failures.push(`${file}: ${message}`);

  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length !== 1) fail(`${titles.length} <title> tags`);
  else if (titles[0][1].trim().length > 60) fail(`title is ${titles[0][1].trim().length} characters (max 60)`);

  const descriptions = [...html.matchAll(/<meta\b[^>]*\bname="description"[^>]*>/gi)];
  if (descriptions.length !== 1) fail(`${descriptions.length} meta descriptions`);
  else {
    const content = /\bcontent="([^"]*)"/.exec(descriptions[0][0])?.[1] ?? '';
    if (content.length < 70 || content.length > 160) fail(`description is ${content.length} characters (70 to 160)`);
  }

  const h1 = [...html.matchAll(/<h1\b/gi)].length;
  if (h1 !== 1) fail(`${h1} <h1> tags`);

  if (route !== '404') {
    const canonicals = [...html.matchAll(/<link\b[^>]*\brel="canonical"[^>]*>/gi)].map((m) => /\bhref="([^"]*)"/.exec(m[0])?.[1]);
    if (canonicals.length !== 1) fail(`${canonicals.length} canonical links`);
    else if (canonicals[0] !== url) fail(`canonical ${canonicals[0]} should be ${url}`);
  }

  for (const block of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(block[1]);
    } catch (error) {
      fail(`invalid JSON-LD (${error.message})`);
    }
  }
}

for (const message of failures) console.error(message);
if (failures.length > 0) {
  console.error(`${failures.length} meta failures in ${pages.length} pages`);
  process.exit(1);
}
console.log(`Meta checks passed on ${pages.length} pages`);
