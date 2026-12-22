import {
  Article,
  ArticleFormValues,
  Category,
  VALIDATION_LIMITS,
} from '../types/blog';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return (cleaned || 'untitled-essay').slice(0, VALIDATION_LIMITS.SLUG_MAX);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingMinutes(text: string): number {
  const words = countWords(text);
  return Math.max(1, Math.min(180, Math.round(words / 220) || 1));
}

export function parseTagsInput(input: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of input.split(',')) {
    const cleaned = raw.trim().slice(0, VALIDATION_LIMITS.TAG_MAX);
    const key = cleaned.toLowerCase();
    if (cleaned && !seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
    if (result.length >= VALIDATION_LIMITS.TAGS_MAX_COUNT) break;
  }
  return result;
}

export function parseMarginNotesInput(input: string): string[] {
  return input
    .split('\n')
    .map((line) => line.trim().slice(0, VALIDATION_LIMITS.MARGIN_NOTE_MAX))
    .filter(Boolean)
    .slice(0, VALIDATION_LIMITS.MARGIN_NOTES_MAX_COUNT);
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (trimmed.length < VALIDATION_LIMITS.EMAIL_MIN || trimmed.length > VALIDATION_LIMITS.EMAIL_MAX) {
    return 'Please enter a valid email address.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (for example, name@domain.com).';
  }
  return null;
}

export function hashEmailKey(email: string): string {
  const normalized = email.trim().toLowerCase();
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < normalized.length; i += 1) {
    const c = normalized.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const len = normalized.length.toString(16).padStart(2, '0');
  return `sub_${part1}_${part2}_${len}`;
}

export function validateCommentBody(body: string): string | null {
  const trimmed = body.trim();
  if (trimmed.length < VALIDATION_LIMITS.COMMENT_MIN) {
    return 'Please write at least a couple of characters before posting.';
  }
  if (trimmed.length > VALIDATION_LIMITS.COMMENT_MAX) {
    return `Comments must be under ${VALIDATION_LIMITS.COMMENT_MAX} characters.`;
  }
  return null;
}

export interface ArticleValidationErrors {
  title?: string;
  subtitle?: string;
  excerpt?: string;
  body?: string;
  issueNumber?: string;
  coverCaption?: string;
}

export function validateArticleForm(values: ArticleFormValues): ArticleValidationErrors {
  const errors: ArticleValidationErrors = {};
  const title = values.title.trim();
  const excerpt = values.excerpt.trim();
  const body = values.body.trim();
  const issue = values.issueNumber.trim();

  if (title.length < VALIDATION_LIMITS.TITLE_MIN) {
    errors.title = 'Enter a headline of at least 2 characters.';
  } else if (title.length > VALIDATION_LIMITS.TITLE_MAX) {
    errors.title = `Keep the headline under ${VALIDATION_LIMITS.TITLE_MAX} characters.`;
  }

  if (values.subtitle.trim().length > VALIDATION_LIMITS.SUBTITLE_MAX) {
    errors.subtitle = `Keep the subtitle under ${VALIDATION_LIMITS.SUBTITLE_MAX} characters.`;
  }

  if (excerpt.length < VALIDATION_LIMITS.EXCERPT_MIN) {
    errors.excerpt = 'Add a short excerpt (at least 10 characters) for front-page listings.';
  } else if (excerpt.length > VALIDATION_LIMITS.EXCERPT_MAX) {
    errors.excerpt = `Keep the excerpt under ${VALIDATION_LIMITS.EXCERPT_MAX} characters.`;
  }

  if (body.length < VALIDATION_LIMITS.BODY_MIN) {
    errors.body = 'Write at least 20 characters in the essay body.';
  } else if (body.length > VALIDATION_LIMITS.BODY_MAX) {
    errors.body = `Essay body exceeds ${VALIDATION_LIMITS.BODY_MAX} characters.`;
  }

  if (!issue || issue.length > VALIDATION_LIMITS.ISSUE_MAX) {
    errors.issueNumber = 'Provide a short issue label (e.g., No. 07).';
  }

  if (values.coverCaption.trim().length > VALIDATION_LIMITS.COVER_CAPTION_MAX) {
    errors.coverCaption = `Keep the caption under ${VALIDATION_LIMITS.COVER_CAPTION_MAX} characters.`;
  }

  return errors;
}

export interface FilterCriteria {
  category: Category | 'All';
  tag: string | null;
  query: string;
}

export function filterArticles(articles: Article[], criteria: FilterCriteria): Article[] {
  const q = criteria.query.trim().toLowerCase();
  const selectedTag = criteria.tag ? criteria.tag.toLowerCase() : null;

  return articles.filter((article) => {
    if (criteria.category !== 'All' && article.category !== criteria.category) {
      return false;
    }
    if (selectedTag && !article.tags.some((t) => t.toLowerCase() === selectedTag)) {
      return false;
    }
    if (q) {
      const haystack = [
        article.title,
        article.subtitle,
        article.excerpt,
        article.category,
        article.body,
        article.tags.join(' '),
        article.issueNumber,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getAllTags(articles: Article[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, { tag: string; count: number }>();
  for (const article of articles) {
    for (const tag of article.tags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { tag, count: 1 });
      }
    }
  }
  return Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.tag.localeCompare(b.tag)
  );
}

export type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3; id: string; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; code: string; language: string }
  | { type: 'divider' };

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    if (line === '---' || line === '***') {
      blocks.push({ type: 'divider' });
      i += 1;
      continue;
    }

    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', code: codeLines.join('\n'), language });
      continue;
    }

    if (line.startsWith('### ')) {
      const text = line.slice(4).trim();
      blocks.push({ type: 'heading', level: 3, id: slugify(text), text });
      i += 1;
      continue;
    }

    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      blocks.push({ type: 'heading', level: 2, id: slugify(text), text });
      i += 1;
      continue;
    }

    if (line.startsWith('# ')) {
      const text = line.slice(2).trim();
      blocks.push({ type: 'heading', level: 2, id: slugify(text), text });
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('#') ||
        next.startsWith('> ') ||
        next.startsWith('- ') ||
        next.startsWith('* ') ||
        next.startsWith('```') ||
        next === '---' ||
        next === '***'
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

export function extractHeadings(markdown: string): Array<{ id: string; text: string; level: 2 | 3 }> {
  return parseMarkdownBlocks(markdown)
    .filter((block): block is Extract<MarkdownBlock, { type: 'heading' }> => block.type === 'heading')
    .map(({ id, text, level }) => ({ id, text, level }));
}

export function formatShortDate(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
}

export function formatMonthYear(ms: number = Date.now()): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(ms));
}

export function makeArticleDocId(title: string, suffix?: string): string {
  const base = slugify(title).replace(/-/g, '_').slice(0, 64);
  const token = (suffix ?? Date.now().toString(36)).replace(/[^a-zA-Z0-9_-]/g, '');
  return `${base}_${token}`.slice(0, 128);
}
