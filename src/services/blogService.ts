import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_SITE_PROFILE, SEED_ARTICLES } from '../data/seedData';
import {
  Article,
  ArticleFormValues,
  BookmarkItem,
  Category,
  CoverKey,
  ReaderComment,
  SiteProfile,
  SubscriberRecord,
  VALIDATION_LIMITS,
} from '../types/blog';
import {
  estimateReadingMinutes,
  formatMonthYear,
  hashEmailKey,
  makeArticleDocId,
  parseMarginNotesInput,
  parseTagsInput,
  slugify,
} from '../utils/blog';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    const secs = Number((val as { seconds: unknown }).seconds);
    if (!Number.isNaN(secs)) return secs * 1000;
  }
  return Date.now();
}

function mapArticleDoc(id: string, data: Record<string, unknown>): Article {
  return {
    id,
    slug: String(data.slug ?? slugify(String(data.title ?? 'essay'))),
    title: String(data.title ?? ''),
    subtitle: String(data.subtitle ?? ''),
    category: (['Technology', 'Design', 'Personal Essays'].includes(String(data.category))
      ? String(data.category)
      : 'Technology') as Category,
    tags: Array.isArray(data.tags) ? data.tags.map((t) => String(t)).slice(0, 8) : [],
    excerpt: String(data.excerpt ?? ''),
    body: String(data.body ?? ''),
    marginNotes: Array.isArray(data.marginNotes)
      ? data.marginNotes.map((n) => String(n)).slice(0, 6)
      : [],
    coverKey: (data.coverKey ? String(data.coverKey) : 'plate_hairlines') as CoverKey,
    coverCaption: String(data.coverCaption ?? ''),
    status: data.status === 'draft' ? 'draft' : 'published',
    issueNumber: String(data.issueNumber ?? 'No. 01'),
    featuredRank: Number(data.featuredRank ?? 0),
    readingMinutes: Math.max(1, Number(data.readingMinutes ?? 1)),
    authorId: String(data.authorId ?? ''),
    authorName: String(data.authorName ?? 'Author'),
    publishedDateLabel: String(data.publishedDateLabel ?? formatMonthYear()),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
    isSeed: false,
  };
}

export async function fetchPublishedArticles(): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapArticleDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        if (a.featuredRank !== b.featuredRank) {
          if (a.featuredRank > 0 && b.featuredRank > 0) return a.featuredRank - b.featuredRank;
          if (a.featuredRank > 0) return -1;
          if (b.featuredRank > 0) return 1;
        }
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesForOwner(): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapArticleDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createArticle(
  values: ArticleFormValues,
  authorId: string,
  authorName: string
): Promise<Article> {
  const title = values.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX);
  const subtitle = values.subtitle.trim().slice(0, VALIDATION_LIMITS.SUBTITLE_MAX);
  const excerpt = values.excerpt.trim().slice(0, VALIDATION_LIMITS.EXCERPT_MAX);
  const body = values.body.trim().slice(0, VALIDATION_LIMITS.BODY_MAX);
  const tags = parseTagsInput(values.tagsInput);
  const marginNotes = parseMarginNotesInput(values.marginNotesInput);
  const issueNumber = values.issueNumber.trim().slice(0, VALIDATION_LIMITS.ISSUE_MAX) || 'No. 07';
  const coverCaption = values.coverCaption.trim().slice(0, VALIDATION_LIMITS.COVER_CAPTION_MAX);
  const safeAuthorName = authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX) || 'Shahid M.';
  const readingMinutes = estimateReadingMinutes(body);
  const slug = slugify(title);
  const id = makeArticleDocId(title);
  const publishedDateLabel = formatMonthYear();
  const path = `articles/${id}`;

  try {
    await setDoc(doc(db, 'articles', id), {
      id,
      slug,
      title,
      subtitle,
      category: values.category,
      tags,
      excerpt,
      body,
      marginNotes,
      coverKey: values.coverKey,
      coverCaption,
      status: values.status,
      issueNumber,
      featuredRank: Math.max(0, Math.min(10, Number(values.featuredRank) || 0)),
      readingMinutes,
      authorId,
      authorName: safeAuthorName,
      publishedDateLabel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      id,
      slug,
      title,
      subtitle,
      category: values.category,
      tags,
      excerpt,
      body,
      marginNotes,
      coverKey: values.coverKey,
      coverCaption,
      status: values.status,
      issueNumber,
      featuredRank: Math.max(0, Math.min(10, Number(values.featuredRank) || 0)),
      readingMinutes,
      authorId,
      authorName: safeAuthorName,
      publishedDateLabel,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateArticle(
  id: string,
  values: ArticleFormValues,
  authorName: string,
  existingPublishedDateLabel: string,
  existingCreatedAtMs: number,
  authorId: string
): Promise<Article> {
  const title = values.title.trim().slice(0, VALIDATION_LIMITS.TITLE_MAX);
  const subtitle = values.subtitle.trim().slice(0, VALIDATION_LIMITS.SUBTITLE_MAX);
  const excerpt = values.excerpt.trim().slice(0, VALIDATION_LIMITS.EXCERPT_MAX);
  const body = values.body.trim().slice(0, VALIDATION_LIMITS.BODY_MAX);
  const tags = parseTagsInput(values.tagsInput);
  const marginNotes = parseMarginNotesInput(values.marginNotesInput);
  const issueNumber = values.issueNumber.trim().slice(0, VALIDATION_LIMITS.ISSUE_MAX) || 'No. 01';
  const coverCaption = values.coverCaption.trim().slice(0, VALIDATION_LIMITS.COVER_CAPTION_MAX);
  const safeAuthorName = authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX) || 'Shahid M.';
  const readingMinutes = estimateReadingMinutes(body);
  const slug = slugify(title);
  const featuredRank = Math.max(0, Math.min(10, Number(values.featuredRank) || 0));
  const publishedDateLabel = existingPublishedDateLabel || formatMonthYear();
  const path = `articles/${id}`;

  try {
    await updateDoc(doc(db, 'articles', id), {
      slug,
      title,
      subtitle,
      category: values.category,
      tags,
      excerpt,
      body,
      marginNotes,
      coverKey: values.coverKey,
      coverCaption,
      status: values.status,
      issueNumber,
      featuredRank,
      readingMinutes,
      authorName: safeAuthorName,
      publishedDateLabel,
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      slug,
      title,
      subtitle,
      category: values.category,
      tags,
      excerpt,
      body,
      marginNotes,
      coverKey: values.coverKey,
      coverCaption,
      status: values.status,
      issueNumber,
      featuredRank,
      readingMinutes,
      authorId,
      authorName: safeAuthorName,
      publishedDateLabel,
      createdAtMs: existingCreatedAtMs,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeArticle(id: string): Promise<void> {
  const path = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterArticlesToCloud(
  authorId: string,
  authorName: string
): Promise<number> {
  const path = 'articles';
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const seed of SEED_ARTICLES) {
      const ref = doc(db, 'articles', seed.id);
      batch.set(ref, {
        id: seed.id,
        slug: seed.slug,
        title: seed.title,
        subtitle: seed.subtitle,
        category: seed.category,
        tags: seed.tags,
        excerpt: seed.excerpt,
        body: seed.body,
        marginNotes: seed.marginNotes,
        coverKey: seed.coverKey,
        coverCaption: seed.coverCaption,
        status: 'published',
        issueNumber: seed.issueNumber,
        featuredRank: seed.featuredRank,
        readingMinutes: seed.readingMinutes,
        authorId,
        authorName: authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX) || seed.authorName,
        publishedDateLabel: seed.publishedDateLabel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count += 1;
    }
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCommentsForArticle(articleId: string): Promise<ReaderComment[]> {
  const path = `articles/${articleId}/comments`;
  try {
    const q = query(
      collection(db, 'articles', articleId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        articleId: String(data.articleId ?? articleId),
        authorId: String(data.authorId ?? ''),
        authorName: String(data.authorName ?? 'Reader'),
        body: String(data.body ?? ''),
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function postComment(
  articleId: string,
  authorId: string,
  authorName: string,
  body: string
): Promise<ReaderComment> {
  const commentId = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const cleanBody = body.trim().slice(0, VALIDATION_LIMITS.COMMENT_MAX);
  const cleanName = authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX) || 'Reader';
  const path = `articles/${articleId}/comments/${commentId}`;
  try {
    await setDoc(doc(db, 'articles', articleId, 'comments', commentId), {
      articleId,
      authorId,
      authorName: cleanName,
      body: cleanBody,
      createdAt: serverTimestamp(),
    });
    return {
      id: commentId,
      articleId,
      authorId,
      authorName: cleanName,
      body: cleanBody,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeComment(articleId: string, commentId: string): Promise<void> {
  const path = `articles/${articleId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserBookmarks(userId: string): Promise<BookmarkItem[]> {
  const path = `users/${userId}/bookmarks`;
  try {
    const q = query(collection(db, 'users', userId, 'bookmarks'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          userId: String(data.userId ?? userId),
          articleId: String(data.articleId ?? d.id),
          title: String(data.title ?? 'Essay'),
          category: (['Technology', 'Design', 'Personal Essays'].includes(String(data.category))
            ? String(data.category)
            : 'Technology') as Category,
          readingMinutes: Math.max(1, Number(data.readingMinutes ?? 1)),
          savedAtMs: toMillis(data.savedAt),
        };
      })
      .sort((a, b) => b.savedAtMs - a.savedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBookmark(userId: string, article: Article): Promise<BookmarkItem> {
  const path = `users/${userId}/bookmarks/${article.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'bookmarks', article.id), {
      userId,
      articleId: article.id,
      title: article.title.slice(0, VALIDATION_LIMITS.TITLE_MAX),
      category: article.category,
      readingMinutes: Math.max(1, Math.min(180, article.readingMinutes)),
      savedAt: serverTimestamp(),
    });
    return {
      userId,
      articleId: article.id,
      title: article.title,
      category: article.category,
      readingMinutes: article.readingMinutes,
      savedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeBookmark(userId: string, articleId: string): Promise<void> {
  const path = `users/${userId}/bookmarks/${articleId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'bookmarks', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSiteProfile(): Promise<SiteProfile> {
  const path = 'siteSettings/profile';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'profile'));
    if (!snap.exists()) return DEFAULT_SITE_PROFILE;
    const data = snap.data() as Record<string, unknown>;
    return {
      publicationName: String(data.publicationName ?? DEFAULT_SITE_PROFILE.publicationName),
      tagline: String(data.tagline ?? DEFAULT_SITE_PROFILE.tagline),
      editionLabel: String(data.editionLabel ?? DEFAULT_SITE_PROFILE.editionLabel),
      authorName: String(data.authorName ?? DEFAULT_SITE_PROFILE.authorName),
      authorRole: String(data.authorRole ?? DEFAULT_SITE_PROFILE.authorRole),
      location: String(data.location ?? DEFAULT_SITE_PROFILE.location),
      bio: String(data.bio ?? DEFAULT_SITE_PROFILE.bio),
      colophon: String(data.colophon ?? DEFAULT_SITE_PROFILE.colophon),
      websiteUrl: String(data.websiteUrl ?? DEFAULT_SITE_PROFILE.websiteUrl),
      updatedAtMs: toMillis(data.updatedAt),
    };
  } catch (error) {
    console.warn('Using default site profile:', error);
    return DEFAULT_SITE_PROFILE;
  }
}

export async function saveSiteProfile(profile: Omit<SiteProfile, 'updatedAtMs'>): Promise<SiteProfile> {
  const path = 'siteSettings/profile';
  const payload = {
    publicationName: profile.publicationName.trim().slice(0, VALIDATION_LIMITS.PROFILE_NAME_MAX),
    tagline: profile.tagline.trim().slice(0, VALIDATION_LIMITS.PROFILE_TAGLINE_MAX),
    editionLabel: profile.editionLabel.trim().slice(0, 60),
    authorName: profile.authorName.trim().slice(0, VALIDATION_LIMITS.AUTHOR_NAME_MAX),
    authorRole: profile.authorRole.trim().slice(0, 100),
    location: profile.location.trim().slice(0, 80),
    bio: profile.bio.trim().slice(0, VALIDATION_LIMITS.PROFILE_BIO_MAX),
    colophon: profile.colophon.trim().slice(0, VALIDATION_LIMITS.PROFILE_COLOPHON_MAX),
    websiteUrl: profile.websiteUrl.trim().slice(0, 200),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'siteSettings', 'profile'), payload);
    return {
      ...payload,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function subscribeToNewsletter(email: string): Promise<'subscribed' | 'already_subscribed'> {
  const cleanEmail = email.trim().toLowerCase().slice(0, VALIDATION_LIMITS.EMAIL_MAX);
  const subId = hashEmailKey(cleanEmail);
  const path = `newsletterSubscribers/${subId}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', subId), {
      email: cleanEmail,
      subscribedAt: serverTimestamp(),
    });
    return 'subscribed';
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (message.includes('permission') || message.includes('insufficient')) {
      return 'already_subscribed';
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubscribersForOwner(): Promise<SubscriberRecord[]> {
  const path = 'newsletterSubscribers';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          email: String(data.email ?? ''),
          subscribedAtMs: toMillis(data.subscribedAt),
        };
      })
      .sort((a, b) => b.subscribedAtMs - a.subscribedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function removeSubscriber(subscriberId: string): Promise<void> {
  const path = `newsletterSubscribers/${subscriberId}`;
  try {
    await deleteDoc(doc(db, 'newsletterSubscribers', subscriberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
