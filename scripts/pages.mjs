import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const LOCALES = new Set(['de', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pl', 'pt', 'ru', 'tr', 'uk', 'zh']);

export function englishPages(root) {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.html')) pages.push(path);
    }
  };
  walk(root);
  return pages
    .map((file) => {
      const route = relative(root, file).replace(/\.html$/, '').replace(/(^|\/)index$/, '');
      return { file, route, url: 'https://manilo.app/' + route };
    })
    .filter(({ route }) => !LOCALES.has(route.split('/')[0]));
}
