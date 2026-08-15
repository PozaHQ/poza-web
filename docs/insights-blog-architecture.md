# Poza Insights architecture

## Decision

Poza Insights lives in the public `poza-web` repository and ships as statically rendered Astro pages through the existing AWS ECS deployment. The first version does not add a database, CMS service, or new runtime API.

This keeps the editorial surface close to the marketing site, makes every article reviewable in GitHub, and reduces the attack surface for a public publishing feature.

## Current deployment map

| Surface | Repository | Runtime | Deployment |
| --- | --- | --- | --- |
| Public website and Insights | `PozaHQ/poza-web` | Astro static output served by Express | GitHub Actions builds a Docker image, pushes it to ECR, and updates ECS in `af-south-1` |
| Authenticated product | `PozaHQ/poza-webapp` | Vue 3 single-page application | GitHub Actions publishes to S3 and invalidates CloudFront in `us-east-1` |

Neither repository currently contains a Vercel project configuration. Vercel is therefore not part of the production path for this feature.

## Request and publishing flow

1. An author adds or edits a Markdown file in `src/content/insights/`.
2. Astro validates frontmatter against the collection schema in `src/content.config.ts`.
3. `src/pages/insights/[slug].astro` creates one static route for each published article.
4. The production build creates the article HTML, collection page, metadata, JSON-LD, and sitemap files.
5. The existing Docker and ECS workflow deploys the resulting site after the change reaches `main`.

Article requests do not query a database. Express serves the generated files in `dist/`, alongside the existing early-access API.

## Content model

Every Insights article must declare:

- title, description, and short excerpt;
- optional search-specific title and description when the editorial headline needs a clearer search intent;
- publication date and optional update date;
- author name and role;
- category, tags, and estimated reading time;
- featured and draft states;
- optional series note and social image.

The `draft` field prevents an unpublished article from appearing in routes and listings. The `featured` field is available for editorial ordering, while the index currently leads with the newest published article.

## Routes

| Route | Purpose |
| --- | --- |
| `/insights` | Editorial landing page with a systems research hero, inquiry index, lead story, founder archive, editorial position, and early-access form |
| `/insights/[slug]` | Statically rendered article |
| `/sitemap-index.xml` | Generated sitemap index |
| `/llms.txt` | Product and editorial summary for language-model crawlers |

## Search and sharing

The implementation includes:

- canonical URLs;
- article-specific search, Open Graph, and social metadata;
- Article, BreadcrumbList, WebPage, WebSite, Organization, and CollectionPage JSON-LD;
- publication and update dates;
- semantic headings and a generated table of contents;
- automatic sitemap generation;
- links from the primary navigation, mobile navigation, footer, and related homepage sections;
- explicit crawler access for OAI-SearchBot, ChatGPT-User, and GPTBot;
- a concise `llms.txt` entity and content guide for Poza, agentic payments, and agentic payments in Africa.

Search-specific fields must accurately summarize visible article content. They are not a place for keyword lists. Topic language should appear naturally in the title, headings, opening answers, image alternatives, and descriptive internal links where it helps a reader understand the page.

`llms.txt` is a proposed convention, not an indexing or citation guarantee. It complements crawlable semantic HTML, canonical URLs, structured data, sitemaps, and clear entity language. The public article remains the source of truth.

The default Poza social card remains the fallback. A later article can provide a dedicated image through `ogImage` frontmatter without changing the page template.

The first article supplies a dedicated 1200 by 630 social card, a 16 by 9 lead visual, and two inline editorial illustrations. Optimised WebP files are used inside the page. The JPEG social card is retained for broad link-preview compatibility. Reproduction prompts live in `docs/image-prompts/`.

## Editorial design system

The Insights index follows a research publication hierarchy rather than extending the product landing-page hero. Its stable sequence is:

1. a two-column hero pairing the publication thesis with a code-native Africa systems research board;
2. a four-column inquiry index for agentic payments, cross-border money, identity and trust, and financial infrastructure;
3. one lead story selected by `featured: true`, with the newest post as fallback;
4. a modular field-note grid that appears only when additional Poza articles exist;
5. the founder archive, which preserves the original 2022 essays;
6. an editorial position and the existing early-access form.

The research board is semantic HTML and responsive SVG, not a generated raster image. This keeps its transaction labels exact, exposes a text equivalent to assistive technology, and allows small technical fragments to be removed on narrow screens without losing the core message. The active Insights navigation state uses a teal underline instead of a pill.

Article pages use the same research-publication system. The desktop opening is a three-column composition with a sticky thesis and table-of-contents rail, the article title and prose, and an article-specific systems panel. The systems panel uses the same geographic country dataset as the Insights index and combines the Africa network view with transaction trace, systems ledger, field note, and flow-index modules. A sticky continuation bar links to the first article section. On smaller screens, the layout becomes a single reading column and the systems panel moves below the article introduction.

The first agentic-payments essay extends that systems panel into a scroll-driven authority storyboard on large desktop screens. Explicit cues in the article introduction and generated heading identifiers select one of a fixed set of semantic HTML, CSS, SVG, and editorial-image scenes. The active scene follows the argument currently in the reading zone, while the table of contents and continuation bar expose the current and next sections. The original systems overview remains the no-JavaScript and narrow-screen fallback. Inline editorial figures remain available below the large-desktop breakpoint. Scene changes must not control scroll position, must preserve a stable panel height, and must disable transitional motion when the reader prefers reduced motion.

Do not create empty search, filtering, carousel, or newsletter controls. Add those only when the corresponding behavior and content depth exist.

Illustrations use tactile editorial media: technical pen, graphite, dry brush, and imperfect risograph texture on warm paper. Avoid glossy 3D objects, glass, neon, generic robots, coins, and UI mockups. Hand-drawn route lines and construction marks are the recurring motif. Motion is limited to restrained scroll reveals and image scale on hover, with reduced-motion behavior inherited from the global stylesheet.

## Editorial safety gate

Before publication, reviewers should confirm that an article:

- distinguishes current capabilities from concepts or future possibilities;
- contains no private roadmap dates, unreleased partner names, internal architecture, security controls, pricing strategy, or regulatory interpretation presented as fact;
- uses public sources for market claims and links directly to them;
- describes principles and user outcomes instead of proprietary implementation details;
- retains the product disclosure when discussing agent payments in development.

## When to add a CMS

Keep the Git-backed model while the founding team is the primary author and publishing remains deliberate. Consider a headless CMS only when at least one of these conditions becomes persistent:

- nontechnical authors need to publish without GitHub;
- scheduled releases and multi-stage approvals become frequent;
- localisation requires editors to manage many language variants;
- publication volume makes pull-request authoring a bottleneck.

If a CMS is added, fetch content at build time and preserve static delivery. Avoid introducing a public runtime content database unless a product requirement needs live, personalised, or user-generated content.

## Authoring a new article

1. Copy an existing file in `src/content/insights/` and choose a descriptive lowercase filename.
2. Complete every required frontmatter field and keep `draft: true` during review.
3. Write the article in Markdown using level-two headings for the generated table of contents.
4. Run `npm run build` to validate the schema and routes.
5. Change `draft` to `false` only in the publication pull request.
