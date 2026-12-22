import { Article, CoverKey, SiteProfile } from '../types/blog';

export const AUTHOR_PORTRAIT_URL = '/src/assets/images/author_portrait_1797927156478.jpg';

export const COVER_MEDIA: Record<
  CoverKey,
  { label: string; src: string | null; plateIndex?: string; plateNote?: string }
> = {
  lead_desk: {
    label: 'Walnut Desk & Notebook',
    src: '/src/assets/images/lead_boring_software_1797927154152.jpg',
  },
  paper_margins: {
    label: 'Typography Monograph & Ruler',
    src: '/src/assets/images/feature_paper_margins_1797927153717.jpg',
  },
  winter_train: {
    label: 'Winter Train Window',
    src: '/src/assets/images/feature_winter_train_1797927154493.jpg',
  },
  small_tools: {
    label: 'Analog Craft Instruments',
    src: '/src/assets/images/feature_small_tools_1797927155592.jpg',
  },
  plate_hairlines: {
    label: 'Archival Plate — Proportion Grid',
    src: null,
    plateIndex: 'Plate V',
    plateNote: 'Rule, Measure & Negative Space',
  },
  plate_commonplace: {
    label: 'Archival Plate — Notebook Index',
    src: null,
    plateIndex: 'Plate VI',
    plateNote: 'Fragments & Marginalia',
  },
};

export const DEFAULT_SITE_PROFILE: SiteProfile = {
  publicationName: 'Marginalia',
  tagline: 'Notes on durable software, quiet interface design, and attentive living.',
  editionLabel: 'Volume IV · Winter 2026',
  authorName: 'Shahid M.',
  authorRole: 'Engineer, Designer & Writer',
  location: 'Published from the Desk',
  bio: `Marginalia began as a private notebook for ideas that did not fit into brief status updates or fast-moving feeds. Each essay here is written slowly—often across several mornings—to clarify what lasts in technology, what feels humane in design, and what deserves our attention away from the screen.

I care deeply about calm software, legible typography, and tools that remain trustworthy five years after you adopt them. Whether I am dissecting a layout grid, tracing why an old command-line utility still feels effortless, or recording reflections from a long train ride, the goal is the same: leave the reader with a clearer eye and a quieter mind.`,
  colophon:
    'Set in Playfair Display, Source Serif 4, DM Sans, and IBM Plex Mono on warm archival paper (#FBF9F5). Saved and synchronized via Cloud Firestore.',
  websiteUrl: 'https://marginalia.journal',
  updatedAtMs: Date.UTC(2026, 11, 1),
};

export const SEED_ARTICLES: Article[] = [
  {
    id: 'seed_boring_software',
    slug: 'the-quiet-value-of-boring-software',
    title: 'The Quiet Value of Boring Software',
    subtitle: 'Why durable tools outlast fashionable architectures and respect the people who inherit them.',
    category: 'Technology',
    tags: ['Software', 'Architecture', 'Craft'],
    excerpt:
      'Most breakthroughs in engineering are loud for a season and exhausting for a decade. The systems we grow fond of are usually calm, legible, and built to be repaired.',
    body: `There is a peculiar pleasure in opening a piece of software written seven years ago and understanding how it works in an afternoon. No labyrinth of clever abstractions, no fragile choreography of hidden background workers, no sudden surprise when an obscure dependency disappears. Just clear inputs, predictable outputs, and a quiet respect for whoever arrives next.

## The Hidden Cost of Novelty

We often mistake excitement for progress. A fresh framework promises to erase the friction of yesterday, and for the first weekend it genuinely feels lighter. Yet production software spends ninety percent of its life in maintenance—being read, debugged, migrated, and handed from one tired engineer to another.

Every unconventional choice acts like a subtle tax paid over years. When a team adopts three novel layers to solve a problem that a plain table and a straightforward function could handle, they are borrowing convenience from the future at steep interest.

> Good engineering rarely asks the reader to admire how clever the author was; it asks only to be clear on a difficult Tuesday morning.

## What Makes a System Durable

Durability is not about resisting change forever. It is about choosing foundations whose failure modes are already well understood. Over time, a handful of habits separate lasting software from brittle prototypes:

- **Prefer plain data shapes** over deeply nested wrappers that obscure intent.
- **Keep dependencies earned**: every package added to a repository is a promise to maintain it later.
- **Write for the cold reader**, the person inspecting a bug report six months after the original context has faded.
- **Separate policy from plumbing** so core rules can be tested without spinning up the whole world.

## Leaving Room for Craft

When the foundation stops demanding constant rescue, something remarkable happens: teams recover the calm required for real craft. Instead of patching self-inflicted complexity, they can polish response times, sharpen error messages, and remove steps that frustrate readers.

The quietest systems rarely win applause at conferences. They simply keep working through winter storms, staff turnovers, and shifting fashions—earning trust one unremarkable day at a time.`,
    marginNotes: [
      'A plain function with clear boundaries is easier to replace than an ornate abstraction.',
      'Maintenance cost is dominated by reading time, not typing speed.',
      'Before adding a layer, ask what specific pain it removes today—not hypothetically.',
    ],
    coverKey: 'lead_desk',
    coverCaption: 'Fig. 1 — Morning study notes on durable systems, walnut desk in north window light.',
    status: 'published',
    issueNumber: 'No. 01',
    featuredRank: 1,
    readingMinutes: 5,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'December 2026',
    createdAtMs: Date.UTC(2026, 11, 14),
    updatedAtMs: Date.UTC(2026, 11, 14),
    isSeed: true,
  },
  {
    id: 'seed_paper_margins',
    slug: 'paper-margins-in-a-liquid-screen-world',
    title: 'Paper Margins in a Liquid Screen World',
    subtitle: 'Borrowing proportion, pacing, and breathing room from centuries of book design.',
    category: 'Design',
    tags: ['Typography', 'Editorial', 'Layout'],
    excerpt:
      'Screens can stretch edge to edge, yet human eyes still long for the calm corridor of a printed page. Generous margins are not wasted space—they are hospitality.',
    body: `Hold a well-printed paperback open in your hands. Before you read a single word, notice how much of the spread is empty. Your thumbs rest comfortably along the outer border without obscuring a letter, the inner gutter prevents text from vanishing into the spine, and each line ends just before your eye begins to tire.

## Why Measure Matters

On wide desktop displays, unrestrained prose becomes an endurance test. When a paragraph spans one hundred and twenty characters from edge to edge, returning from the end of one line to the start of the next turns into guesswork.

Keeping reading columns near **65 to 75 characters** restores rhythm. Paired with relaxed leading—roughly one and three-quarters the font size—the eye glides downward without losing its footing.

> Empty paper is not the absence of design; it is the quiet frame that allows thought to breathe.

## Three Lessons from Broadsheets

Print editors solved dense information problems long before glass displays existed. Their solutions remain astonishingly practical:

- **One unmistakable lead**: every front page tells the reader where to look first without shouting everywhere at once.
- **Hairline rules over heavy boxes**: delicate horizontal borders group related stories while keeping the canvas light.
- **Quiet metadata**: dates, reading times, and issue numbers whisper beneath the headline so the title stays central.

## Calm Interfaces Earn Longer Attention

When readers open an article that looks like a crowded cockpit, they skim defensively and leave early. When the screen offers steady margins, high-contrast ink, and honest pacing, shoulders drop—and people actually finish what they began reading.`,
    marginNotes: [
      'Optimal prose measure sits between 60ch and 75ch across desktop viewports.',
      'High-contrast serif body copy excels for sustained long-form reading.',
    ],
    coverKey: 'paper_margins',
    coverCaption: 'Fig. 2 — Open monograph spread illustrating inner gutter and generous outer margin.',
    status: 'published',
    issueNumber: 'No. 02',
    featuredRank: 2,
    readingMinutes: 4,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'November 2026',
    createdAtMs: Date.UTC(2026, 10, 28),
    updatedAtMs: Date.UTC(2026, 10, 28),
    isSeed: true,
  },
  {
    id: 'seed_winter_train',
    slug: 'notes-from-a-winter-train-north',
    title: 'Notes from a Winter Train North',
    subtitle: 'On intermittent signal, frosted glass, and the rare gift of having nowhere to rush.',
    category: 'Personal Essays',
    tags: ['Travel', 'Reflections', 'Writing'],
    excerpt:
      'For three hours the carriage drifted through cedar mist and pale farmland, leaving just enough room for a notebook, cooling tea, and unfinished thoughts.',
    body: `The morning train left twenty minutes before sunrise, carrying mostly commuters, two hikers with muddy boots, and an older woman knitting a deep forest scarf without glancing at her hands. By the time we cleared the last suburban platform, frost had begun sketching fern shapes along the lower corner of my window.

## Watching Without Capturing

When mobile reception fades between valleys, a familiar restlessness appears for about ten minutes. You reach toward your pocket out of muscle memory, realize there is nothing new waiting, and slowly put the phone away.

After that brief withdrawal, the landscape widens. Wet fence posts flash past in steady meter. A farmhouse light flickers behind dark spruce. Somewhere across the aisle a thermos clicks open and the faint smell of cardamom tea drifts down the carriage.

> Certain thoughts only arrive at the speed of a local train, when the world stops asking for an immediate reply.

## What Makes It Into the Notebook

I stopped trying to write finished sentences while moving. Instead, I collected small physical details I knew I would otherwise forget by evening:

- The exact slate blue of snow tucked beneath railway ties at dawn.
- A station clock running four minutes optimistic.
- The quiet generosity of a stranger passing a folded newspaper across the aisle.

By the time the conductor announced the northern terminus, my notebook held only two pages of loose ink—yet I stepped onto the platform feeling as though the day had doubled in length.`,
    marginNotes: [
      'Low-signal afternoons often produce the sharpest observations of the week.',
      'Recorded on the 06:40 northbound local, carriage three.',
    ],
    coverKey: 'winter_train',
    coverCaption: 'Fig. 3 — Frost along the northbound window ledge, early morning.',
    status: 'published',
    issueNumber: 'No. 03',
    featuredRank: 3,
    readingMinutes: 4,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'November 2026',
    createdAtMs: Date.UTC(2026, 10, 12),
    updatedAtMs: Date.UTC(2026, 10, 12),
    isSeed: true,
  },
  {
    id: 'seed_small_tools',
    slug: 'small-tools-and-the-craft-of-finishing',
    title: 'Small Tools and the Craft of Finishing',
    subtitle: 'How narrowing scope turns endless side projects into durable, finished instruments.',
    category: 'Technology',
    tags: ['Craft', 'Software', 'Focus'],
    excerpt:
      'Every drawer holds a single-purpose tool we reach for instinctively. Digital products deserve the same discipline: do one honest job completely.',
    body: `On my workbench lies a brass caliper older than I am. It has no interchangeable screens, no cloud companion, and no settings drawer. Yet when I need to measure the thickness of a board or the gap of a hinge, it answers honestly in two seconds.

## Why Projects Stall

Ambition rarely kills a personal project directly; sprawling scope does. A simple writing tool grows a billing tier, then a social feed, then a plugin marketplace—until the author forgets why they wanted to build it in the first place.

Finishing is a skill distinct from starting. A small, complete tool teaches far more than an ambitious blueprint left half-wired in a forgotten folder.

## Designing for Closure

When planning something new, I now write down three quiet boundaries before opening an editor:

- **One primary job**: explain what the tool does in a single plain sentence.
- **No speculative features**: postpone every extra option until real use demands it.
- **A defined finish line**: decide what "ready to share" looks like on day one.

Finished work develops a dignity of its own. Even modest software feels remarkable when every button works cleanly, edge cases behave gracefully, and nothing lingers halfway done.`,
    marginNotes: [
      'Scope restraint is the surest way for an independent builder to ship consistently.',
      'Small tools compose far better than sprawling platforms.',
    ],
    coverKey: 'small_tools',
    coverCaption: 'Fig. 4 — Brass calipers, cedar pencil, bone folder, and hand-stitched notebook.',
    status: 'published',
    issueNumber: 'No. 04',
    featuredRank: 4,
    readingMinutes: 4,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'October 2026',
    createdAtMs: Date.UTC(2026, 9, 25),
    updatedAtMs: Date.UTC(2026, 9, 25),
    isSeed: true,
  },
  {
    id: 'seed_hairlines_shadows',
    slug: 'when-hairlines-speak-louder-than-shadows',
    title: 'When Hairlines Speak Louder Than Shadows',
    subtitle: 'Trading visual noise for structure, contrast, and deliberate typographic hierarchy.',
    category: 'Design',
    tags: ['Design', 'Minimalism', 'Typography'],
    excerpt:
      'Wrapping every sentence in a rounded card and drop shadow flattens hierarchy. A disciplined grid with crisp hairline rules lets the content carry weight.',
    body: `Open ten newly launched web pages and you can almost trace the same stencil beneath them: floating cards inside wider cards, soft gray shadows stacked upon subtle gradients, and colored capsules tagging every date and word count.

## Elevation Inflation

Drop shadows exist to communicate physical distance. When everything on screen hovers above the canvas, nothing actually stands out. The eye stops trusting depth cues and instead scans for relief.

Flattening a layout back onto a single calm plane—warm paper, crisp ink, and delicate **1px hairline rules**—restores instant legibility. Suddenly a bold headline feels monumental again, and a photograph becomes a true window rather than another sticker inside a box.

> Restraint gives every surviving element twice the voice it had before.

## Practical Ways to Quiet a Screen

If a page feels cramped without looking particularly full, try subtracting three decorative layers before adding anything new:

- Replace rounded badge enclosures around static metadata with quiet inline text separated by a middot.
- Let spacing and alignment group related items before reaching for a border.
- Reserve your strongest accent color for actions the reader genuinely needs to press.

The result feels timeless rather than trendy—an interface that ages gracefully instead of asking for a redesign next quarter.`,
    marginNotes: [
      'A single accent ink (deep lapis) goes further than four competing status colors.',
      'Try removing every border temporarily; keep only the lines that clarify reading order.',
    ],
    coverKey: 'plate_hairlines',
    coverCaption: 'Plate V — Structural proportion grid in monochrome ink.',
    status: 'published',
    issueNumber: 'No. 05',
    featuredRank: 0,
    readingMinutes: 3,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'October 2026',
    createdAtMs: Date.UTC(2026, 9, 10),
    updatedAtMs: Date.UTC(2026, 9, 10),
    isSeed: true,
  },
  {
    id: 'seed_commonplace_book',
    slug: 'on-keeping-a-commonplace-book',
    title: 'On Keeping a Commonplace Book',
    subtitle: 'Gathering borrowed sentences, odd questions, and half-formed arguments for later seasons.',
    category: 'Personal Essays',
    tags: ['Writing', 'Reading', 'Habits'],
    excerpt:
      'Long before bookmarks and cloud folders, readers kept stitched notebooks filled with passages worth meeting twice. The habit still steadies a scattered mind.',
    body: `Most books leave behind a faint emotional weather rather than a crisp memory. A year after finishing a biography or monograph, you remember that it sharpened your thinking—yet struggle to recall the single paragraph that stopped you in your chair.

## Copying by Hand Slows the Pulse

A commonplace book is simply an index of what caught your attention. It carries no pressure to be original or polished. You copy down a paragraph from an essay, sketch a small diagram from a museum placard, or jot a stubborn question that stayed with you after dinner.

Transcribing slowly forces you to weigh each clause. You notice how an author hinges an argument, where they pause, and which words pull more weight than the rest.

> A library tells others what you own; a commonplace book quietly reveals what stayed with you.

## Revisiting Is Where Value Lives

The real magic arrives six months later, when you flip backward looking for one note and stumble across three others you had forgotten. Suddenly a passage about bridge engineering sits beside a line from a poem about patience, and an essay idea surfaces between them uninvited.

Whether you keep it in linen cloth or a quiet digital journal, a commonplace book turns fleeting reading into lasting conversation with your past self.`,
    marginNotes: [
      'Date every entry, even if it is only two sentences long.',
      'An imperfect index you actually revisit beats an elaborate taxonomy you abandon.',
    ],
    coverKey: 'plate_commonplace',
    coverCaption: 'Plate VI — Archival index card layout for gathered fragments.',
    status: 'published',
    issueNumber: 'No. 06',
    featuredRank: 0,
    readingMinutes: 4,
    authorId: 'seed_author',
    authorName: 'Shahid M.',
    publishedDateLabel: 'September 2026',
    createdAtMs: Date.UTC(2026, 8, 22),
    updatedAtMs: Date.UTC(2026, 8, 22),
    isSeed: true,
  },
];
