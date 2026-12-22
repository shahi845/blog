import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  countWords,
  estimateReadingMinutes,
  parseTagsInput,
  parseMarginNotesInput,
  validateEmail,
  hashEmailKey,
  validateCommentBody,
  validateArticleForm,
  filterArticles,
  getAllTags,
  parseMarkdownBlocks,
  extractHeadings,
  makeArticleDocId,
} from './blog';
import type { Article } from '../types/blog';

const sampleArticles: Article[] = [
  {
    id: 'art_1',
    slug: 'quiet-value-of-boring-software',
    title: 'The Quiet Value of Boring Software',
    subtitle: 'Why durable systems outlast fashionable architectures.',
    category: 'Technology',
    tags: ['Software', 'Craft'],
    excerpt: 'Tools built with restraint tend to endure far longer than those chasing novelty.',
    body: '## First Principles\n\nBoring software is a kindness to future maintainers.',
    marginNotes: ['Note one'],
    coverKey: 'lead_desk',
    coverCaption: 'Desk study',
    status: 'published',
    issueNumber: 'No. 01',
    featuredRank: 1,
    readingMinutes: 5,
    authorId: 'u1',
    authorName: 'Shahid M.',
    publishedDateLabel: 'December 2026',
    createdAtMs: 1000,
    updatedAtMs: 1000,
  },
  {
    id: 'art_2',
    slug: 'hairlines-over-shadows',
    title: 'When Hairlines Speak Louder Than Shadows',
    subtitle: 'Notes on editorial hierarchy.',
    category: 'Design',
    tags: ['Typography', 'Craft'],
    excerpt: 'A single 1px rule gives clarity without heavy elevation.',
    body: '## Restraint\n\nWhitespace carries the rhythm of a printed page.',
    marginNotes: [],
    coverKey: 'plate_hairlines',
    coverCaption: '',
    status: 'published',
    issueNumber: 'No. 02',
    featuredRank: 0,
    readingMinutes: 4,
    authorId: 'u1',
    authorName: 'Shahid M.',
    publishedDateLabel: 'November 2026',
    createdAtMs: 900,
    updatedAtMs: 900,
  },
];

test('slugify produces clean lowercase hyphenated slugs', () => {
  assert.equal(slugify('The Quiet Value of Boring Software!'), 'the-quiet-value-of-boring-software');
  assert.equal(slugify('   '), 'untitled-essay');
});

test('word count and reading minutes clamp reasonably', () => {
  assert.equal(countWords('one two three'), 3);
  assert.equal(countWords('   '), 0);
  assert.equal(estimateReadingMinutes('short text'), 1);
  assert.equal(estimateReadingMinutes(Array(660).fill('word').join(' ')), 3);
});

test('parseTagsInput deduplicates case-insensitively and caps count', () => {
  assert.deepEqual(
    parseTagsInput('Design, design, Craft, Typography, a, b, c, d, e, f'),
    ['Design', 'Craft', 'Typography', 'a', 'b', 'c', 'd', 'e']
  );
});

test('parseMarginNotesInput splits non-empty lines and caps at 6', () => {
  const notes = parseMarginNotesInput('Line 1\n\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6\nLine 7');
  assert.equal(notes.length, 6);
  assert.equal(notes[0], 'Line 1');
});

test('validateEmail accepts valid emails and rejects malformed input', () => {
  assert.equal(validateEmail('reader@example.com'), null);
  assert.notEqual(validateEmail(''), null);
  assert.notEqual(validateEmail('not-an-email'), null);
  assert.notEqual(validateEmail('a@b'), null);
});

test('hashEmailKey is deterministic, case-insensitive, and Firestore-ID safe', () => {
  const a = hashEmailKey('Reader@Example.COM');
  const b = hashEmailKey('reader@example.com ');
  assert.equal(a, b);
  assert.match(a, /^[a-zA-Z0-9_-]+$/);
});

test('validateCommentBody enforces min and max bounds', () => {
  assert.notEqual(validateCommentBody('a'), null);
  assert.equal(validateCommentBody('Thoughtful reflection on restraint.'), null);
  assert.notEqual(validateCommentBody('x'.repeat(2001)), null);
});

test('validateArticleForm catches missing required fields', () => {
  const errors = validateArticleForm({
    title: 'A',
    subtitle: '',
    category: 'Technology',
    tagsInput: '',
    excerpt: 'Too short',
    body: 'Short',
    marginNotesInput: '',
    coverKey: 'lead_desk',
    coverCaption: '',
    issueNumber: '',
    featuredRank: 0,
    status: 'draft',
  });
  assert.ok(errors.title);
  assert.ok(errors.excerpt);
  assert.ok(errors.body);
  assert.ok(errors.issueNumber);
});

test('filterArticles combines category, tag, and search query', () => {
  assert.equal(filterArticles(sampleArticles, { category: 'All', tag: null, query: '' }).length, 2);
  assert.equal(filterArticles(sampleArticles, { category: 'Design', tag: null, query: '' }).length, 1);
  assert.equal(filterArticles(sampleArticles, { category: 'All', tag: 'craft', query: '' }).length, 2);
  assert.equal(filterArticles(sampleArticles, { category: 'All', tag: null, query: 'hairlines' }).length, 1);
  assert.equal(filterArticles(sampleArticles, { category: 'Technology', tag: 'Typography', query: '' }).length, 0);
});

test('getAllTags counts and sorts tags cleanly', () => {
  const tags = getAllTags(sampleArticles);
  assert.deepEqual(tags[0], { tag: 'Craft', count: 2 });
  assert.equal(tags.length, 3);
});

test('parseMarkdownBlocks and extractHeadings parse editorial blocks accurately', () => {
  const md = [
    '## Section One',
    '',
    'First paragraph with **bold** text.',
    '',
    '> A quiet quote stays longer.',
    '',
    '- First item',
    '- Second item',
    '',
    '```ts',
    'const quiet = true;',
    '```',
    '',
    '---',
    '',
    '### Subheading',
  ].join('\n');

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'quote');
  assert.equal(blocks[3].type, 'list');
  assert.equal(blocks[4].type, 'code');
  assert.equal(blocks[5].type, 'divider');
  assert.equal(blocks[6].type, 'heading');

  const headings = extractHeadings(md);
  assert.deepEqual(headings, [
    { id: 'section-one', text: 'Section One', level: 2 },
    { id: 'subheading', text: 'Subheading', level: 3 },
  ]);
});

test('makeArticleDocId produces valid Firestore IDs', () => {
  const id = makeArticleDocId('Notes from a Winter Train North!', 'abc123');
  assert.equal(id, 'notes_from_a_winter_train_north_abc123');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});
