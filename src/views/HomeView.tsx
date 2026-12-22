import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, X } from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import { CoverArtwork } from '../components/CoverArtwork';
import { NewsletterStrip } from '../components/NewsletterStrip';
import {
  CATEGORIES,
  type AppView,
  type Article,
  type Category,
} from '../types/blog';
import { filterArticles, getAllTags } from '../utils/blog';

interface HomeViewProps {
  onOpenEssay: (article: Article) => void;
  onNavigate: (view: AppView) => void;
  onSelectTagInArchive: (tag: string) => void;
}

export function HomeView({
  onOpenEssay,
  onNavigate,
  onSelectTagInArchive,
}: HomeViewProps) {
  const { publishedArticles, profile, bookmarkedIds, toggleBookmark, isOwner, usingSeedFallback } =
    useBlog();
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const leadArticle = publishedArticles[0] ?? null;
  const secondaryFeatures = publishedArticles.slice(1, 4);
  const allTags = useMemo(() => getAllTags(publishedArticles), [publishedArticles]);

  const filteredArchive = useMemo(
    () =>
      filterArticles(publishedArticles, {
        category: selectedCategory,
        tag: selectedTag,
        query,
      }),
    [publishedArticles, selectedCategory, selectedTag, query]
  );

  const hasActiveFilters =
    selectedCategory !== 'All' || selectedTag !== null || query.trim().length > 0;

  return (
    <div>
      {/* Classic Broadsheet Masthead Band */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pt-10 md:pt-14 pb-8 md:pb-10">
        <div className="border-t-2 border-b border-[#1C1917] py-2.5 flex items-center justify-between gap-4 font-mono text-[11px] md:text-xs text-[#57534E] tabular-nums">
          <span>{profile.editionLabel}</span>
          <span className="hidden md:inline">Essays on Technology, Design &amp; Quiet Craft</span>
          <span className="shrink-0">{publishedArticles.length} Dispatches</span>
        </div>

        <div className="pt-8 md:pt-10 pb-8 text-center border-b border-[#D6CEBE]">
          <h1 className="font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold tracking-tight leading-[1.02] text-[#1C1917]">
            {profile.publicationName}
          </h1>
          <p className="font-prose text-base md:text-lg text-[#57534E] max-w-xl mx-auto mt-4 leading-relaxed">
            {profile.tagline}
          </p>
          {isOwner && usingSeedFallback && (
            <div className="mt-5 flex items-center justify-center">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="text-xs font-medium text-[#1E3A8A] underline underline-offset-4 hover:text-[#172554] cursor-pointer"
              >
                Open Writing Studio to publish or import these starter essays to the cloud
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Tier 1: Lead Essay */}
      {leadArticle && (
        <section
          aria-label="Lead essay"
          className="max-w-6xl mx-auto px-6 md:px-10 pb-14 md:pb-18"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 group">
              <button
                type="button"
                onClick={() => onOpenEssay(leadArticle)}
                className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
                aria-label={`Read lead essay: ${leadArticle.title}`}
              >
                <CoverArtwork
                  coverKey={leadArticle.coverKey}
                  alt={leadArticle.title}
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full"
                  priority
                />
              </button>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78716C] tabular-nums mb-4">
                  <span>{leadArticle.issueNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1E3A8A]">{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.publishedDateLabel}</span>
                </div>

                <h2 className="font-display text-3xl md:text-[40px] font-semibold leading-[1.12] tracking-tight text-[#1C1917] mb-4">
                  <button
                    type="button"
                    onClick={() => onOpenEssay(leadArticle)}
                    className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                  >
                    {leadArticle.title}
                  </button>
                </h2>

                {leadArticle.subtitle && (
                  <p className="font-prose italic text-lg text-[#57534E] leading-relaxed mb-5">
                    {leadArticle.subtitle}
                  </p>
                )}

                <p className="font-prose text-[15.5px] text-[#292524] leading-[1.75] mb-6">
                  {leadArticle.excerpt}
                </p>
              </div>

              <div className="pt-5 border-t border-[#E5DED2] flex items-center justify-between gap-4">
                <div className="text-xs text-[#57534E] tabular-nums">
                  <span>By {leadArticle.authorName}</span>
                  <span className="mx-2 text-[#A8A29E]" aria-hidden="true">·</span>
                  <span>{leadArticle.readingMinutes} min read</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void toggleBookmark(leadArticle)}
                    aria-label={
                      bookmarkedIds.has(leadArticle.id)
                        ? `Remove "${leadArticle.title}" from reading list`
                        : `Bookmark "${leadArticle.title}"`
                    }
                    className="p-2 text-[#57534E] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={bookmarkedIds.has(leadArticle.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEssay(leadArticle)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Read Essay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tier 2: Secondary Featured Essays */}
      {secondaryFeatures.length > 0 && (
        <section
          aria-labelledby="featured-heading"
          className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-14 border-t border-[#D6CEBE]"
        >
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2
              id="featured-heading"
              className="font-display text-2xl font-semibold text-[#1C1917]"
            >
              Featured Dispatches
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('archive')}
              className="text-sm font-medium text-[#57534E] hover:text-[#1E3A8A] underline underline-offset-4 decoration-[#D6CEBE] hover:decoration-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse full archive
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-9">
            {secondaryFeatures.map((article) => {
              const saved = bookmarkedIds.has(article.id);
              return (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between pb-6 md:pb-0 border-b md:border-b-0 border-[#E5DED2]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenEssay(article)}
                      className="block w-full mb-5 cursor-pointer"
                      aria-label={`Read "${article.title}"`}
                    >
                      <CoverArtwork
                        coverKey={article.coverKey}
                        alt={article.title}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#78716C] tabular-nums mb-2.5">
                      <span className="text-[#1E3A8A]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedDateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingMinutes} min</span>
                    </div>

                    <h3 className="font-display text-xl font-semibold leading-snug text-[#1C1917] mb-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenEssay(article)}
                        className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                      >
                        {article.title}
                      </button>
                    </h3>

                    <p className="font-prose text-[15px] text-[#57534E] leading-relaxed mb-4">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E5DED2] mt-auto">
                    <button
                      type="button"
                      onClick={() => onOpenEssay(article)}
                      className="text-xs font-medium text-[#1C1917] hover:text-[#1E3A8A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Continue reading</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(article)}
                      aria-label={
                        saved
                          ? `Remove "${article.title}" from reading list`
                          : `Bookmark "${article.title}"`
                      }
                      className="p-1.5 text-[#78716C] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Quiet Newsletter Band */}
      <NewsletterStrip variant="band" idPrefix="home-news" />

      {/* Tier 3: Recent Dispatches & Instant Filter Index */}
      <section
        id="archive-section"
        aria-labelledby="index-heading"
        className="max-w-6xl mx-auto px-6 md:px-10 pt-14 md:pt-18 pb-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#1C1917]">
          <div>
            <p className="font-mono text-xs text-[#78716C] mb-1.5">
              Catalogue &amp; Index
            </p>
            <h2
              id="index-heading"
              className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917]"
            >
              All Essays
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <label htmlFor="home-search" className="sr-only">
                Search essays by title, topic, or text
              </label>
              <Search
                className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="home-search"
                type="text"
                role="searchbox"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search essays or tags..."
                className="w-full bg-[#FBF9F5] border border-[#C9C0B0] pl-9 pr-8 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none min-h-[40px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-b border-[#E5DED2]">
          <div role="tablist" aria-label="Filter essays by desk" className="flex flex-wrap items-center gap-5">
            {(['All', ...CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#1E3A8A]' : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#1E3A8A]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs text-[#78716C] tabular-nums">
            Showing {filteredArchive.length} of {publishedArticles.length}
          </p>
        </div>

        {/* Optional quiet tag filter row */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 border-b border-[#E5DED2] text-xs">
            <span className="font-mono text-[#78716C]">Topics:</span>
            {allTags.slice(0, 8).map(({ tag, count }) => {
              const active = selectedTag?.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`transition-colors cursor-pointer tabular-nums ${
                    active
                      ? 'text-[#1E3A8A] font-semibold underline underline-offset-4'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tag} ({count})
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedTag(null);
                  setQuery('');
                }}
                className="ml-auto text-[#1E3A8A] font-medium hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* Archive Rows */}
        {filteredArchive.length === 0 ? (
          <div className="py-16 text-center border-b border-[#E5DED2]">
            <p className="font-display text-2xl text-[#1C1917] mb-2">
              No essays match your search
            </p>
            <p className="font-prose text-sm text-[#57534E] mb-6">
              Try a broader term or clear the active topic filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedTag(null);
                setQuery('');
              }}
              className="px-5 py-2.5 border border-[#1C1917] text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Show All Essays
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E5DED2] border-b border-[#E5DED2]">
            {filteredArchive.map((article) => {
              const saved = bookmarkedIds.has(article.id);
              return (
                <article
                  key={article.id}
                  className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  <div className="md:col-span-2 font-mono text-xs text-[#78716C] tabular-nums space-y-1">
                    <div>{article.issueNumber}</div>
                    <div>{article.publishedDateLabel}</div>
                  </div>

                  <div className="md:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-1.5">
                      <span className="text-[#1E3A8A] font-medium">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readingMinutes} min read</span>
                      {article.tags.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onSelectTagInArchive(article.tags[0])}
                            className="hover:text-[#1C1917] hover:underline cursor-pointer"
                          >
                            {article.tags[0]}
                          </button>
                        </>
                      )}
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
                    <p className="font-prose text-[15px] text-[#57534E] leading-relaxed max-w-2xl">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="md:col-span-3 flex md:justify-end items-center gap-3 md:pt-1">
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(article)}
                      aria-label={
                        saved
                          ? `Remove "${article.title}" from reading list`
                          : `Bookmark "${article.title}"`
                      }
                      className="p-2 text-[#78716C] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEssay(article)}
                      className="text-sm font-medium text-[#1C1917] hover:text-[#1E3A8A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
