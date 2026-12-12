import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, APP_STORE_URL, APP_STORE_ID, CHATGPT_APP_URL, CLAUDE_CONNECTOR_URL, DASHBOARD_URL, MCP_URL } from '../consts';
import { BANKS } from '../data/banks';

const page = (name: string, url: string, note: string) => `- [${name}](${url}): ${note}`;
const byTitle = <T extends { data: { title: string } }>(a: T, b: T) => a.data.title.localeCompare(b.data.title);

export const GET: APIRoute = async () => {
  const guides = (await getCollection('guides')).sort(byTitle);
  const help = (await getCollection('help')).sort(byTitle);

  const sections = [
    `# Manilo

> Talk to your money. Manilo (formerly Ledgy) is a multi-currency expense tracker for iOS. Free download with no ads. An optional paid Manilo Cloud subscription adds AI intake, multi-device sync, group sharing, Apple Watch logging, Telegram bot, web dashboard, and an MCP server that lets Claude, ChatGPT, Cursor, and any MCP-compatible AI assistant read, add, and edit your expenses in plain English. App Store ID: ${APP_STORE_ID}.`,
    `## Key facts

- Platform: iOS 15+. iOS only (iPhone, iPad, Apple Watch); no Android
- Price: free app with no ads; optional Manilo Cloud subscription at $5.99/month or $39.99/year, 7-day free trial
- ChatGPT app: ${CHATGPT_APP_URL}
- Claude connector: ${CLAUDE_CONNECTOR_URL}
- Voice logging: on-device speech (Apple Speech framework); only resulting text sent to server
- Multi-currency: daily-refreshed ECB FX rates, per-account currency, primary currency conversion
- MCP server URL: ${MCP_URL} (OAuth 2.0 / RFC 7591 Dynamic Client Registration)
- REST API base: https://api.manilo.app/api/v1/
- Languages: 14 fully translated locales (EN, DE, ES, FR, HI, IT, JA, KO, PL, PT-BR, RU, TR, UK, ZH-Hans)
- CSV import: 29 locale auto-detection
- No ads, no tracking SDKs, no data brokers
- Data ownership: offline-first SQLite on device; cloud sync is encrypted`,
    `## Marketing

${page('Home', `${SITE}/`, 'overview, features, capture surfaces, MCP, FAQ')}
${page('Plans & upgrade', `${DASHBOARD_URL}/upgrade`, 'plan selector and web checkout (on the dashboard)')}
${page('Integrations / MCP', `${SITE}/integrations`, 'pick your assistant (ChatGPT, Claude, Cursor, or any MCP client) and connect in about a minute; one-click connect for ChatGPT, Claude and Cursor, copy-paste server URL for any other MCP client; prompt examples, capabilities, privacy controls')}
${page('Manilo in ChatGPT', `${SITE}/chatgpt`, 'import bank statements by chat (ChatGPT or Claude), connection steps, statement formats, trial and pricing FAQ')}
${page('About', `${SITE}/about`, 'who makes Manilo (formerly Ledgy), platform, price, contact')}`,
    `## Import

Each bank page shows where to export a PDF or CSV statement and how to import it by chat in ChatGPT or Claude.

${page('All banks', `${SITE}/import`, 'every bank page in one list')}
${BANKS.map((b) => page(b.name, `${SITE}/import/${b.slug}`, b.country)).join('\n')}`,
    guides.length &&
      `## Guides

${page('All guides', `${SITE}/guides`, 'grouped by topic')}
${guides.map((g) => page(g.data.title, `${SITE}/guides/${g.id}`, g.data.description)).join('\n')}`,
    help.length &&
      `## Help

${page('All Help articles', `${SITE}/help`, 'grouped by section')}
${help.map((h) => page(h.data.title, `${SITE}/help/${h.id}`, h.data.description)).join('\n')}`,
    `## Documentation

${page('API v1 Reference', `${SITE}/api-v1`, 'REST endpoints for accounts, categories, budgets, groups, transactions; PAT auth; bulk ops')}
${page('Support / Help Center', `${SITE}/support`, 'install, voice, Siri, Watch, Telegram, Apple Wallet, billing, troubleshooting')}`,
    `## Legal

- [Privacy Policy](${SITE}/privacy)
- [Terms of Service](${SITE}/terms)`,
    `## App Store

${page('Download on the App Store', APP_STORE_URL, `App ID ${APP_STORE_ID}`)}`,
  ];

  return new Response(sections.filter(Boolean).join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
