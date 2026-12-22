import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  OWNER_EMAIL,
  testConnection,
} from '../firebase';
import { DEFAULT_SITE_PROFILE, SEED_ARTICLES } from '../data/seedData';
import {
  createArticle,
  fetchAllArticlesForOwner,
  fetchPublishedArticles,
  fetchSiteProfile,
  fetchUserBookmarks,
  removeArticle,
  removeBookmark,
  saveBookmark,
  saveSiteProfile,
  seedStarterArticlesToCloud,
  updateArticle,
} from '../services/blogService';
import type {
  Article,
  ArticleFormValues,
  BookmarkItem,
  SiteProfile,
} from '../types/blog';

export interface ToastNotice {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface BlogContextValue {
  user: User | null;
  authReady: boolean;
  isOwner: boolean;
  loadingArticles: boolean;
  usingSeedFallback: boolean;
  articles: Article[];
  publishedArticles: Article[];
  bookmarks: BookmarkItem[];
  bookmarkedIds: Set<string>;
  profile: SiteProfile;
  toasts: ToastNotice[];
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: number) => void;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  refreshArticles: () => Promise<void>;
  toggleBookmark: (article: Article) => Promise<boolean>;
  saveDraftOrPublish: (values: ArticleFormValues, existing?: Article) => Promise<Article>;
  deleteArticleById: (id: string) => Promise<void>;
  loadSeedIntoCloud: () => Promise<void>;
  updateProfile: (next: Omit<SiteProfile, 'updatedAtMs'>) => Promise<SiteProfile>;
}

const BlogContext = createContext<BlogContextValue | null>(null);

export function BlogProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudArticles, setCloudArticles] = useState<Article[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const isOwner = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    fetchSiteProfile()
      .then((loaded) => setProfile(loaded))
      .catch(() => {
        // Keep default editorial profile cleanly
      });
  }, []);

  const refreshArticles = useCallback(async () => {
    setLoadingArticles(true);
    try {
      const list = isOwner
        ? await fetchAllArticlesForOwner()
        : await fetchPublishedArticles();
      setCloudArticles(list);
    } catch {
      // Keep gracefully showing starter essays if cloud read fails offline
      setCloudArticles([]);
    } finally {
      setLoadingArticles(false);
    }
  }, [isOwner]);

  useEffect(() => {
    if (!authReady) return;
    void refreshArticles();
  }, [authReady, refreshArticles]);

  useEffect(() => {
    if (!authReady || !user) {
      setBookmarks([]);
      return;
    }
    fetchUserBookmarks(user.uid)
      .then((list) => setBookmarks(list))
      .catch(() => {
        setBookmarks([]);
      });
  }, [authReady, user]);

  const usingSeedFallback = cloudArticles.length === 0;

  const articles = useMemo<Article[]>(() => {
    if (cloudArticles.length > 0) return cloudArticles;
    return SEED_ARTICLES;
  }, [cloudArticles]);

  const publishedArticles = useMemo<Article[]>(
    () =>
      articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => {
          if (a.featuredRank > 0 && b.featuredRank > 0) return a.featuredRank - b.featuredRank;
          if (a.featuredRank > 0) return -1;
          if (b.featuredRank > 0) return 1;
          return b.createdAtMs - a.createdAtMs;
        }),
    [articles]
  );

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.articleId)),
    [bookmarks]
  );

  const signIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in successfully.', 'success');
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') return;
      notify('Could not complete sign-in. Please allow popups and try again.', 'error');
    }
  }, [notify]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setBookmarks([]);
    notify('You have been signed out.', 'info');
  }, [notify]);

  const toggleBookmark = useCallback(
    async (article: Article): Promise<boolean> => {
      if (!user) {
        notify('Sign in with Google to save essays to your reading list.', 'info');
        return false;
      }
      const isSaved = bookmarkedIds.has(article.id);
      try {
        if (isSaved) {
          await removeBookmark(user.uid, article.id);
          setBookmarks((prev) => prev.filter((b) => b.articleId !== article.id));
          notify('Removed from reading list.', 'info');
          return false;
        }
        const saved = await saveBookmark(user.uid, article);
        setBookmarks((prev) => [saved, ...prev.filter((b) => b.articleId !== article.id)]);
        notify('Saved to your reading list.', 'success');
        return true;
      } catch {
        notify('Could not update your bookmark right now.', 'error');
        return isSaved;
      }
    },
    [user, bookmarkedIds, notify]
  );

  const saveDraftOrPublish = useCallback(
    async (values: ArticleFormValues, existing?: Article): Promise<Article> => {
      if (!user || !isOwner) {
        throw new Error('Only the journal owner can save or publish essays.');
      }
      const authorName = profile.authorName || user.displayName || 'Shahid M.';
      let saved: Article;
      if (existing && !existing.isSeed) {
        saved = await updateArticle(
          existing.id,
          values,
          authorName,
          existing.publishedDateLabel,
          existing.createdAtMs,
          existing.authorId
        );
      } else {
        saved = await createArticle(values, user.uid, authorName);
      }
      await refreshArticles();
      notify(
        saved.status === 'published' ? 'Essay published to the broadsheet.' : 'Draft saved to the cloud.',
        'success'
      );
      return saved;
    },
    [user, isOwner, profile.authorName, refreshArticles, notify]
  );

  const deleteArticleById = useCallback(
    async (id: string) => {
      if (!user || !isOwner) {
        throw new Error('Only the journal owner can delete essays.');
      }
      await removeArticle(id);
      await refreshArticles();
      notify('Essay deleted.', 'info');
    },
    [user, isOwner, refreshArticles, notify]
  );

  const loadSeedIntoCloud = useCallback(async () => {
    if (!user || !isOwner) return;
    const authorName = profile.authorName || user.displayName || 'Shahid M.';
    const count = await seedStarterArticlesToCloud(user.uid, authorName);
    await refreshArticles();
    notify(`Loaded ${count} starter essays into Cloud Firestore.`, 'success');
  }, [user, isOwner, profile.authorName, refreshArticles, notify]);

  const updateProfile = useCallback(
    async (next: Omit<SiteProfile, 'updatedAtMs'>) => {
      const saved = await saveSiteProfile(next);
      setProfile(saved);
      notify('Journal profile updated.', 'success');
      return saved;
    },
    [notify]
  );

  const value: BlogContextValue = {
    user,
    authReady,
    isOwner,
    loadingArticles,
    usingSeedFallback,
    articles,
    publishedArticles,
    bookmarks,
    bookmarkedIds,
    profile,
    toasts,
    notify,
    dismissToast,
    signIn,
    logout,
    refreshArticles,
    toggleBookmark,
    saveDraftOrPublish,
    deleteArticleById,
    loadSeedIntoCloud,
    updateProfile,
  };

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>;
}

export function useBlog(): BlogContextValue {
  const ctx = useContext(BlogContext);
  if (!ctx) throw new Error('useBlog must be used within BlogProvider');
  return ctx;
}
