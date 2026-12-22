export type Category = 'Technology' | 'Design' | 'Personal Essays';

export type ArticleStatus = 'draft' | 'published';

export type CoverKey =
  | 'lead_desk'
  | 'paper_margins'
  | 'winter_train'
  | 'small_tools'
  | 'plate_hairlines'
  | 'plate_commonplace';

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Category;
  tags: string[];
  excerpt: string;
  body: string;
  marginNotes: string[];
  coverKey: CoverKey;
  coverCaption: string;
  status: ArticleStatus;
  issueNumber: string;
  featuredRank: number;
  readingMinutes: number;
  authorId: string;
  authorName: string;
  publishedDateLabel: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
}

export interface ArticleFormValues {
  title: string;
  subtitle: string;
  category: Category;
  tagsInput: string;
  excerpt: string;
  body: string;
  marginNotesInput: string;
  coverKey: CoverKey;
  coverCaption: string;
  issueNumber: string;
  featuredRank: number;
  status: ArticleStatus;
}

export interface ReaderComment {
  id: string;
  articleId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

export interface BookmarkItem {
  userId: string;
  articleId: string;
  title: string;
  category: Category;
  readingMinutes: number;
  savedAtMs: number;
}

export interface SiteProfile {
  publicationName: string;
  tagline: string;
  editionLabel: string;
  authorName: string;
  authorRole: string;
  location: string;
  bio: string;
  colophon: string;
  websiteUrl: string;
  updatedAtMs: number;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  subscribedAtMs: number;
}

export type AppView = 'home' | 'archive' | 'essay' | 'bookmarks' | 'about' | 'studio';

export const CATEGORIES: readonly Category[] = [
  'Technology',
  'Design',
  'Personal Essays',
] as const;

export const COVER_KEYS: readonly CoverKey[] = [
  'lead_desk',
  'paper_margins',
  'winter_train',
  'small_tools',
  'plate_hairlines',
  'plate_commonplace',
] as const;

export const VALIDATION_LIMITS = {
  TITLE_MIN: 2,
  TITLE_MAX: 140,
  SUBTITLE_MAX: 240,
  SLUG_MAX: 120,
  EXCERPT_MIN: 10,
  EXCERPT_MAX: 360,
  BODY_MIN: 20,
  BODY_MAX: 60000,
  TAG_MAX: 32,
  TAGS_MAX_COUNT: 8,
  MARGIN_NOTE_MAX: 300,
  MARGIN_NOTES_MAX_COUNT: 6,
  COVER_CAPTION_MAX: 220,
  ISSUE_MAX: 24,
  AUTHOR_NAME_MAX: 80,
  COMMENT_MIN: 2,
  COMMENT_MAX: 2000,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  PROFILE_NAME_MIN: 2,
  PROFILE_NAME_MAX: 60,
  PROFILE_TAGLINE_MIN: 4,
  PROFILE_TAGLINE_MAX: 180,
  PROFILE_BIO_MIN: 20,
  PROFILE_BIO_MAX: 3000,
  PROFILE_COLOPHON_MAX: 600,
} as const;
