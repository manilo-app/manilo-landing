// Submits new or changed sitemap URLs to IndexNow. Usage: INDEXNOW_KEY=<key> OLD_SITEMAP=<live sitemap saved before deploy> node indexnow.mjs. Never fails the deploy.
import { readFileSync } from 'node:fs';

const HOST = 'manilo.app';

function entries(xml) {
  return new Map([...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => [
    /<loc>([^<]+)<\/loc>/.exec(body)?.[1],
    /<lastmod>([^<]+)<\/lastmod>/.exec(body)?.[1] ?? '',
  ]));
}

try {
  const key = process.env.INDEXNOW_KEY;
  const next = entries(readFileSync('dist/sitemap.xml', 'utf8'));
  let live = new Map();
  try {
    live = entries(readFileSync(process.env.OLD_SITEMAP, 'utf8'));
  } catch {}
  const urlList = [...next].filter(([loc, lastmod]) => live.get(loc) !== lastmod).map(([loc]) => loc);
  if (!key || urlList.length === 0) {
    console.log(`IndexNow: nothing sent (key ${key ? 'set' : 'missing'}, ${urlList.length} changed)`);
  } else {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList }),
    });
    console.log(`IndexNow: sent ${urlList.length} URLs, status ${response.status}`);
  }
} catch (error) {
  console.log(`IndexNow skipped: ${error.message}`);
}
