import type { APIRoute } from 'astro';
import { execSync } from 'node:child_process';
import { getCollection } from 'astro:content';
import { SITE } from '../consts';
import { PAGE_DICTS, PAGE_LOCALES, DEFAULT_LOCALE, localeUrl } from '../i18n/config';
import { isoDate } from '../lib/structured-data';

const PAGE_COMPONENTS: Record<string, string> = {
  home: 'Home',
  integrations: 'Integrations',
  chatgpt: 'Chatgpt',
  support: 'Support',
  api: 'ApiV1',
  privacy: 'Privacy',
  terms: 'Terms',
};
const BANK_SOURCES = ['src/data/banks.ts', 'src/components/pages/BankImport.astro'];

const git = (args: string) => execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();

// A shallow checkout dates every file to its single commit, the same date on every URL, which is worse than no lastmod.
const hasHistory = (() => {
  try {
    return git('rev-parse --is-shallow-repository') === 'false';
  } catch {
    return false;
  }
})();

const commitDates = new Map<string, string | undefined>();
function commitDate(files: string[]): string | undefined {
  if (!hasHistory) return undefined;
  const key = files.join(' ');
  if (!commitDates.has(key)) {
    try {
      commitDates.set(key, git(`log -1 --format=%cI -- ${key}`) || undefined);
    } catch {
      commitDates.set(key, undefined);
    }
  }
  return commitDates.get(key);
}

const latest = (dates: Date[]) => isoDate(new Date(Math.max(...dates.map((d) => d.getTime()))));

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  alternates?: string;
}

export const GET: APIRoute = async () => {
  const urls = new Map<string, SitemapUrl>();
  // A page listed below replaces its PAGE_LOCALES entry, keeping the dated version
  const add = (url: SitemapUrl) => urls.set(url.loc, url);

  for (const [path, locales] of Object.entries(PAGE_LOCALES)) {
    const alternates =
      locales.length > 1
        ? [
            ...locales.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${localeUrl(l, path)}"/>`),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${localeUrl(DEFAULT_LOCALE, path)}"/>`,
          ].join('\n')
        : undefined;
    const dict = PAGE_DICTS[path];
    for (const l of locales) {
      const sources = dict ? [`src/components/pages/${PAGE_COMPONENTS[dict]}.astro`, `src/i18n/${l}/${dict}.json`] : path.startsWith('/import/') ? BANK_SOURCES : [];
      add({ loc: SITE + localeUrl(l, path), lastmod: sources.length ? commitDate(sources) : undefined, alternates });
    }
  }

  add({ loc: `${SITE}/import`, lastmod: commitDate(['src/pages/import.astro', ...BANK_SOURCES]) });
  add({ loc: `${SITE}/about`, lastmod: commitDate(['src/pages/about.astro']) });

  for (const collection of ['guides', 'help'] as const) {
    const entries = await getCollection(collection);
    if (entries.length === 0) continue;
    add({ loc: `${SITE}/${collection}`, lastmod: latest(entries.map((e) => e.data.updated)) });
    for (const e of entries) add({ loc: `${SITE}/${collection}/${e.id}`, lastmod: isoDate(e.data.updated) });
  }

  const blocks = [...urls.values()].map(({ loc, lastmod, alternates }) =>
    [`  <url>`, `    <loc>${loc}</loc>`, lastmod && `    <lastmod>${lastmod}</lastmod>`, alternates, `  </url>`].filter(Boolean).join('\n'),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${blocks.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
