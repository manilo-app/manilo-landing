import { SITE, SITE_NAME, APP_STORE_URL, CHATGPT_APP_URL, CLAUDE_CONNECTOR_URL, GITHUB_MCP_URL, SUPPORT_EMAIL } from '../consts';

type JsonLd = Record<string, unknown>;

const CONTEXT = 'https://schema.org';
const PERSON_ID = `${SITE}/about#person`;
const ORGANIZATION_ID = `${SITE}/#organization`;
const LOGO = { '@type': 'ImageObject', url: `${SITE}/assets/manilo-icon.svg` };

const AUTHOR = { '@type': 'Person', '@id': PERSON_ID, name: 'Borys Harholinskyi', url: `${SITE}/about` };
const PUBLISHER = { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: `${SITE}/`, logo: LOGO };

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export function article(
  type: 'Article' | 'TechArticle',
  page: { title: string; description: string; path: string; updated: Date },
): JsonLd {
  const url = SITE + page.path;
  return {
    '@context': CONTEXT,
    '@type': type,
    headline: page.title,
    description: page.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en',
    image: `${SITE}/assets/og-image.png`,
    datePublished: isoDate(page.updated),
    dateModified: isoDate(page.updated),
    author: AUTHOR,
    publisher: PUBLISHER,
  };
}

export function breadcrumbs(trail: [name: string, path: string][]): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
  };
}

const MD_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const faqAnswerHtml = (answer: string) => escapeHtml(answer).replace(MD_LINK, '<a href="$2">$1</a>');

export function faqPage(faq: { q: string; a: string }[]): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a.replace(MD_LINK, '$1') },
    })),
  };
}

export function collectionPage(page: {
  title: string;
  description: string;
  path: string;
  items: { name: string; path: string }[];
}): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'CollectionPage',
    name: page.title,
    description: page.description,
    url: SITE + page.path,
    inLanguage: 'en',
    publisher: PUBLISHER,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: page.items.length,
      itemListElement: page.items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: SITE + item.path })),
    },
  };
}

export function person(): JsonLd {
  return { '@context': CONTEXT, ...AUTHOR, jobTitle: 'Developer of Manilo' };
}

export function organization(): JsonLd {
  return {
    '@context': CONTEXT,
    ...PUBLISHER,
    alternateName: 'Ledgy',
    email: SUPPORT_EMAIL,
    sameAs: [APP_STORE_URL, CHATGPT_APP_URL, CLAUDE_CONNECTOR_URL, GITHUB_MCP_URL],
  };
}
