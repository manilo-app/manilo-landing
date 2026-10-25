# Website rules

Every website task follows these rules: pages, guides, Help articles, meta tags, structured data, llms.txt, deploys. They apply to every agent on the task (writers, critics, judges); pass this file to each of them. Tooling and pipeline: docs/seo/aeo-2026-10/03-rules-and-pipeline.md.

## Guide or Help article
Test: would someone who has never heard of Manilo type this into a search or ask it of ChatGPT? Yes → Guide, no (it only comes up while using the app) → Help article
1. Guide (src/content/guides, URL /guides/<slug>): a reader without the app, arriving with a problem in their own words. One search intent per guide, ends with the App Store link, states only facts a Help article already states and links to it
2. Help article (src/content/help, URL /help/<slug>): someone who has the app. How a feature works, what a status means, how to fix something. No selling. Source of truth for every fact; the in-app Help links only here. Until the set exists the single /support page is the source; a fact is added there or to the Help set before a guide uses it
3. A topic that needs both: the fact goes into Help first, then the guide tells the story and links to it. Never the same steps in both
4. Product facts come only from public/llms.txt, public/llms-full.txt and the in-app Help. Anything missing there (price lines are, today) is added there first

## Tone and facts
- copy is confident and states what works. No hedges, no invented numbers, no "tested on" claims for things we never ran
- iOS only (iPhone, iPad, Apple Watch). Never promise or hint at Android, web app or Mac app
- prices only as $5.99/month and $39.99/year with the 7-day trial, free app with no ads; never a discount, saving percentage or "cheapest" claim
- Manilo is not a bank connection: never imply open banking or automatic bank sync. Import is by CSV or by chat with an assistant
- never remove, shrink or weaken a selling fact because a critic calls it unsupported; report it to the owner in one line
- competitors are named calmly with a fair "Best for"; never quote their performance claims or a price their own site does not show. Apple and competitor facts come from official pages, checked on the day and dated
- the site states what the released app does; an unreleased feature goes live with its release

## Writing a guide or Help article
1. title, H1 and meta use the searcher's words. The lede's first sentence is the answer, quotable as is by Google or an AI assistant, with no formulaic "Yes:". The first body paragraph never restates the lede
2. no moralising, chatty asides, jokes, filler intros, defensive lines. Each fact once per page. Jargon (MCP, OAuth, FX rate) is explained once in plain words or dropped
3. a figure always carries its conditions once. Dates in tables
4. a Guide ends with the App Store link (https://apps.apple.com/app/id6761738170). Where the topic is ChatGPT or an assistant it also carries the direct app link https://chatgpt.com/plugins/plugin_asdk_app_6a037e4f480081919938b01d5943dec4. The layout renders both; no extra CTA in the body
5. text must read as written by a person: no em dashes, no stock AI phrases (worth noting, seamless, robust, game-changer, dive in, whether you're...), no rhythmic triplets, no identical structure across answers
6. a page's `updated` date moves only with a real content change (sitemap lastmod reads it); a title-only or description-only change leaves it
7. a guide takes `topics` from the closed GUIDE_TOPICS list (a new topic only when two guides share it). "More guides" is computed; never hand-pick links or add a "More guides" paragraph
8. every page tells its facts in its own words: no passage of 15 or more words repeats on another page, including the 9 /import/<bank> pages, Home FAQ and chatgpt page. A fact another page explains gets one sentence and a link. Neighbouring topics differ in what they tell, not only in nouns (bank names, currencies). The check fails the build and lists every pair

## Search and AI answers
1. `<title>` at most 60 characters, searcher's words first. Guides and Help articles carry no suffix; only home and navigational pages (Support, guides hub, Integrations, Privacy, Terms) keep " – Manilo". The title is a complete natural phrase or question, never clipped shorthand: drop a word, never the grammar
2. meta description 70 to 160 characters (aim 155), answers the page's own question. Never reuse another page's sentence
3. H2s carry the words people search, where natural. No keyword stuffing
4. FAQ answers are 1 to 3 sentences, the first one answers alone so an AI can quote it, no bare "Yes."/"No.". Each ends with one link to the page that states the fact. One data list feeds both visible FAQ and FAQPage JSON-LD
5. every indexable page: one H1, one canonical, JSON-LD (Article + BreadcrumbList; FAQPage when it has FAQ), listed in sitemap.xml and in llms.txt
6. English first. Locales are made only after the English page is approved, never in the same pass

## Review, show, publish
1. three critics (searcher / AI answer, copy editor, fact-checker), writer revises, second critic round, a judge settles disputes and builds. No hand edits after the judge; never ask the owner to choose wording
2. show the owner real built pages from dist/: self-contained HTML (CSS inlined, images as data URIs, scripts dropped), because he reads on his phone. No localhost links, no mock-ups
3. agents never push or deploy. Deploy is the owner's git push to main; GitHub Actions runs the checks and publishes. Never run git unless asked
