import { useCallback, useEffect, useState } from 'react';
import { BlogProvider, useBlog } from './context/BlogContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ToastBar } from './components/ToastBar';
import { HomeView } from './views/HomeView';
import { ArchiveView } from './views/ArchiveView';
import { EssayView } from './views/EssayView';
import { BookmarksView } from './views/BookmarksView';
import { AboutView } from './views/AboutView';
import { StudioView } from './views/StudioView';
import type { AppView, Article } from './types/blog';

function AppShell() {
  const { articles } = useBlog();
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeEssaySlug, setActiveEssaySlug] = useState<string | null>(null);
  const [archiveTag, setArchiveTag] = useState<string | null>(null);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [readingProgress, setReadingProgress] = useState<number | undefined>(undefined);

  // Sync URL hash for shareable routes
  useEffect(() => {
    function syncFromHash() {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash || hash === 'home') {
        setActiveView('home');
        setActiveEssaySlug(null);
      } else if (hash === 'archive') {
        setActiveView('archive');
      } else if (hash === 'bookmarks') {
        setActiveView('bookmarks');
      } else if (hash === 'about') {
        setActiveView('about');
      } else if (hash === 'studio') {
        setActiveView('studio');
      } else if (hash.startsWith('essay/')) {
        setActiveEssaySlug(hash.slice(6));
        setActiveView('essay');
      }
    }
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigate = useCallback((view: AppView) => {
    setActiveView(view);
    if (view !== 'essay') {
      setActiveEssaySlug(null);
      setReadingProgress(undefined);
    }
    if (view !== 'archive') {
      setArchiveTag(null);
    }
    window.location.hash = view === 'home' ? '' : `#${view}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openEssay = useCallback((article: Article) => {
    setActiveEssaySlug(article.slug);
    setActiveView('essay');
    window.location.hash = `#essay/${article.slug}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const selectTagInArchive = useCallback((tag: string) => {
    setArchiveTag(tag);
    setActiveView('archive');
    window.location.hash = '#archive';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const editEssayInStudio = useCallback((article: Article) => {
    setEditingArticle(article);
    setActiveView('studio');
    setReadingProgress(undefined);
    window.location.hash = '#studio';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleProgress = useCallback((progress: number) => {
    setReadingProgress(progress);
  }, []);

  const activeEssay =
    activeView === 'essay'
      ? articles.find((a) => a.slug === activeEssaySlug) ?? articles[0] ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        readingProgress={activeView === 'essay' ? readingProgress : undefined}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onOpenEssay={openEssay}
            onNavigate={navigate}
            onSelectTagInArchive={selectTagInArchive}
          />
        )}
        {activeView === 'archive' && (
          <ArchiveView
            initialTag={archiveTag}
            onOpenEssay={openEssay}
          />
        )}
        {activeView === 'essay' && activeEssay && (
          <EssayView
            article={activeEssay}
            onBack={() => navigate('home')}
            onOpenEssay={openEssay}
            onEditEssay={editEssayInStudio}
            onSelectTag={selectTagInArchive}
            onReadingProgress={handleProgress}
          />
        )}
        {activeView === 'bookmarks' && (
          <BookmarksView
            onOpenEssay={openEssay}
            onNavigate={navigate}
          />
        )}
        {activeView === 'about' && (
          <AboutView onNavigate={navigate} />
        )}
        {activeView === 'studio' && (
          <StudioView
            initialEditArticle={editingArticle}
            onClearInitialEdit={() => setEditingArticle(null)}
            onPreviewPublished={openEssay}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
      <ToastBar />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BlogProvider>
        <AppShell />
      </BlogProvider>
    </ErrorBoundary>
  );
}
