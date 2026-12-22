import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, X } from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import { CATEGORIES, type Article, type Category } from '../types/blog';
import { filterArticles, getAllTags } from '../utils/blog';

interface ArchiveViewProps {
  initialTag?: string | null;
  onOpenEssay: (article: Article) => void;
}

type SortOrder = 'newest' | 'issue' | 'shortest';

export function ArchiveView({ initialTag = null, onOpenEssay }: ArchiveViewProps) {
  const { publishedArticles, bookmarkedIds, toggleBookmark } = useBlog();
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [tag, setTag] = useState<string | null>(initialTag);
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const allTags = useMemo(() => getAllTags(publishedArticles), [publishedArticles]);

  const results = useMemo(() => {
    const filtered = filterArticles(publishedArticles, { category, tag, query });
    return [...filtered].sort((a, b) => {
      if (sortOrder === 'shortest') return a.readingMinutes - b.readingMinutes;
      if (sortOrder === 'issue') return a.issueNumber.localeCompare(b.issueNumber);
      return b.createdAtMs - a.createdAtMs;
    });
  }, [publishedArticles, category, tag, query, sortOrder]);

  const hasFilters = category !== 'All' || tag !== null || query.trim().length > 0;

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16">
      <div className="pb-8 border-b-2 border-[#1C1917]">
        <p className="font-mono text-xs text-[#78716C] mb-2">Complete Index</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1C1917] mb-3">
          Archive
        </h1>
        <p className="font-prose text-base md:text-lg text-[#57534E] max-w-2xl leading-relaxed">
          Browse every published dispatch across technology, design, and personal essays.
          Filter by desk, topical index, or search directly inside any manuscript.
        </p>
      </div>

      {/* Controls */}
      <div className="py-6 border-b border-[#E5DED2] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 relative">
          <label htmlFor="archive-search" className="sr-only">
            Search archive
          </label>
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="archive-search"
            type="text"
            role="searchbox"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, excerpts, body text..."
            className="w-full bg-[#FBF9F5] border border-[#C9C0B0] pl-9 pr-8 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none min-h-[42px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-wrap items-center gap-4">
          {(['All', ...CATEGORIES] as const).map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                  active
                    ? 'border-[#1E3A8A] text-[#1E3A8A]'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-3 flex items-center lg:justify-end gap-2">
          <label htmlFor="archive-sort" className="text-xs font-mono text-[#78716C] shrink-0">
            Sort:
          </label>
          <select
            id="archive-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none min-h-[40px]"
          >
            <option value="newest">Newest first</option>
            <option value="issue">Issue order</option>
            <option value="shortest">Shortest read</option>
          </select>
        </div>
      </div>

      {/* Main Split: Tag Index + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
        <aside className="lg:col-span-3 order-2 lg:order-1">
          <div className="lg:sticky lg:top-24">
            <h2 className="font-mono text-xs text-[#78716C] pb-3 border-b border-[#D6CEBE] mb-4">
              Topic Index
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setTag(null)}
                  className={`w-full flex items-center justify-between py-1 cursor-pointer transition-colors ${
                    tag === null
                      ? 'text-[#1E3A8A] font-semibold'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <span>All Topics</span>
                  <span className="font-mono text-xs tabular-nums">
                    {publishedArticles.length}
                  </span>
                </button>
              </li>
              {allTags.map(({ tag: t, count }) => {
                const active = tag?.toLowerCase() === t.toLowerCase();
                return (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => setTag(active ? null : t)}
                      className={`w-full flex items-center justify-between py-1 cursor-pointer transition-colors ${
                        active
                          ? 'text-[#1E3A8A] font-semibold'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <span>{t}</span>
                      <span className="font-mono text-xs tabular-nums">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <div className="lg:col-span-9 order-1 lg:order-2">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5DED2] text-xs font-mono text-[#78716C] tabular-nums">
            <span>
              {results.length} {results.length === 1 ? 'essay' : 'essays'} found
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setTag(null);
                  setQuery('');
                }}
                className="font-sans text-[#1E3A8A] font-medium hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl text-[#1C1917] mb-2">
                No essays found
              </p>
              <p className="font-prose text-sm text-[#57534E] mb-6">
                Adjust your search phrase or clear the selected category and topic.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setTag(null);
                  setQuery('');
                }}
                className="px-5 py-2.5 border border-[#1C1917] text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5DED2] border-b border-[#E5DED2]">
              {results.map((article) => {
                const saved = bookmarkedIds.has(article.id);
                return (
                  <article
                    key={article.id}
                    className="py-7 flex flex-col sm:flex-row sm:items-start justify-between gap-5"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78716C] tabular-nums mb-2">
                        <span>{article.issueNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1E3A8A]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedDateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingMinutes} min read</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1917] leading-snug mb-2">
                        <button
                          type="button"
                          onClick={() => onOpenEssay(article)}
                          className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h3>
                      <p className="font-prose text-[15px] text-[#57534E] leading-relaxed mb-3 max-w-2xl">
                        {article.excerpt}
                      </p>
                      {article.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                          {article.tags.map((t, idx) => (
                            <span key={t} className="inline-flex items-center gap-2">
                              {idx > 0 && <span aria-hidden="true">·</span>}
                              <button
                                type="button"
                                onClick={() => setTag(t)}
                                className="hover:text-[#1E3A8A] cursor-pointer"
                              >
                                {t}
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEssay(article)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#1E3A8A] cursor-pointer whitespace-nowrap"
                      >
                        <span>Read Essay</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleBookmark(article)}
                        aria-label={
                          saved
                            ? `Remove "${article.title}" from reading list`
                            : `Bookmark "${article.title}"`
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#78716C] hover:text-[#1E3A8A] cursor-pointer"
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          fill={saved ? 'currentColor' : 'none'}
                        />
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
