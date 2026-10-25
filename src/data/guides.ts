export const GUIDE_TOPICS = [
  'chatgpt',
  'claude-and-mcp',
  'bank-import',
  'privacy',
  'alternatives',
  'voice',
  'currencies',
  'apple-wallet',
] as const;
export type GuideTopic = (typeof GUIDE_TOPICS)[number];

export const TOPIC_LABELS: Record<GuideTopic, string> = {
  chatgpt: 'ChatGPT',
  'claude-and-mcp': 'Claude and other assistants',
  'bank-import': 'Bank statement import',
  privacy: 'Privacy',
  alternatives: 'Alternatives',
  voice: 'Voice logging',
  currencies: 'Currencies and travel',
  'apple-wallet': 'Apple Wallet',
};

export const ASSISTANT_TOPICS: readonly GuideTopic[] = ['chatgpt', 'claude-and-mcp'];

interface TopicTagged {
  id: string;
  data: { topics: readonly GuideTopic[] };
}

// A shared topic that few guides carry says more about kinship than a common one.
export function relatedGuides<T extends TopicTagged>(slug: string, all: readonly T[]): T[] {
  const counts = new Map<GuideTopic, number>();
  for (const guide of all) for (const topic of guide.data.topics) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  const self = all.find((g) => g.id === slug);
  if (!self) return [];
  const score = (guide: T) =>
    guide.data.topics.filter((t) => self.data.topics.includes(t)).reduce((sum, t) => sum + 1 / counts.get(t)!, 0);
  return all
    .filter((g) => g.id !== slug)
    .map((guide) => ({ guide, score: score(guide) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.guide.id.localeCompare(b.guide.id))
    .slice(0, 3)
    .map(({ guide }) => guide);
}
