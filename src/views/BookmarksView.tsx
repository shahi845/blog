import { ArrowRight, Bookmark } from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import type { AppView, Article } from '../types/blog';
import { formatShortDate } from '../utils/blog';

interface BookmarksViewProps {
  onOpenEssay: (article: Article) => void;
  onNavigate: (view: AppView) => void;
}

export function BookmarksView({ onOpenEssay, onNavigate }: BookmarksViewProps) {
  const { user, bookmarks, articles, toggleBookmark, signIn } = useBlog();

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-12 md:py-16">
      <div className="pb-8 border-b-2 border-[#1C1917]">
        <p className="font-mono text-xs text-[#78716C] mb-2">Private Shelf</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1C1917] mb-3">
          Reading List
        </h1>
        <p className="font-prose text-base md:text-lg text-[#57534E] max-w-xl leading-relaxed">
          Essays saved for a quieter hour. Your reading list stays private to your account
          and follows you across every device.
        </p>
      </div>

      {!user ? (
        <div className="py-16 text-center border-b border-[#E5DED2]">
          <Bookmark className="w-6 h-6 text-[#78716C] mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-3">
            Sign in to keep a reading list
          </h2>
          <p className="font-prose text-sm text-[#57534E] max-w-md mx-auto mb-7 leading-relaxed">
            Bookmarks sync privately to your Google account so essays you save on desktop
            are waiting when you open the journal on your phone.
          </p>
          <button
            type="button"
            onClick={() => void signIn()}
            className="px-6 py-3 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium hover:bg-[#172554] transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="py-16 text-center border-b border-[#E5DED2]">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] mb-3">
            Your shelf is currently empty
          </h2>
          <p className="font-prose text-sm text-[#57534E] max-w-md mx-auto mb-7 leading-relaxed">
            Select the bookmark icon on any essay to gather it here for later reading.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('archive')}
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#1C1917] text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors cursor-pointer"
          >
            <span>Browse the Archive</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5DED2] border-b border-[#E5DED2]">
          {bookmarks.map((item) => {
            const matched = articles.find((a) => a.id === item.articleId);
            return (
              <div
                key={item.articleId}
                className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78716C] tabular-nums mb-1.5">
                    <span className="text-[#1E3A8A]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readingMinutes} min read</span>
                    <span aria-hidden="true">·</span>
                    <span>Saved {formatShortDate(item.savedAtMs)}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                    {matched ? (
                      <button
                        type="button"
                        onClick={() => onOpenEssay(matched)}
                        className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                      >
                        {item.title}
                      </button>
                    ) : (
                      <span>{item.title}</span>
                    )}
                  </h2>
                  {!matched && (
                    <p className="text-xs text-[#78716C] mt-1">
                      This essay is no longer published.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {matched && (
                    <button
                      type="button"
                      onClick={() => onOpenEssay(matched)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#1E3A8A] cursor-pointer whitespace-nowrap"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void toggleBookmark(
                        matched ?? {
                          id: item.articleId,
                          slug: '',
                          title: item.title,
                          subtitle: '',
                          category: item.category,
                          tags: [],
                          excerpt: '',
                          body: '',
                          marginNotes: [],
                          coverKey: 'plate_hairlines',
                          coverCaption: '',
                          status: 'published',
                          issueNumber: '',
                          featuredRank: 0,
                          readingMinutes: item.readingMinutes,
                          authorId: '',
                          authorName: '',
                          publishedDateLabel: '',
                          createdAtMs: 0,
                          updatedAtMs: 0,
                        }
                      )
                    }
                    className="text-xs text-[#78716C] hover:text-[#991B1B] cursor-pointer whitespace-nowrap"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
