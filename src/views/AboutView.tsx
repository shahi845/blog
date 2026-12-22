import { useState } from 'react';
import { AUTHOR_PORTRAIT_URL } from '../data/seedData';
import { useBlog } from '../context/BlogContext';
import { NewsletterStrip } from '../components/NewsletterStrip';
import type { AppView } from '../types/blog';

interface AboutViewProps {
  onNavigate: (view: AppView) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  const { profile, publishedArticles, isOwner } = useBlog();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const paragraphs = profile.bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const categoryCounts = publishedArticles.reduce<Record<string, number>>((acc, a) => {
    acc[a.category] = (acc[a.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16">
        <div className="pb-8 border-b-2 border-[#1C1917] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#78716C] mb-2">About the Journal</p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1C1917]">
              {profile.authorName}
            </h1>
            <p className="font-prose italic text-lg text-[#57534E] mt-2">
              {profile.authorRole} · {profile.location}
            </p>
          </div>
          {isOwner && (
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="text-sm font-medium text-[#1E3A8A] underline underline-offset-4 hover:text-[#172554] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit Profile in Studio
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-10 items-start">
          <div className="lg:col-span-4">
            <figure>
              <div className="aspect-square w-full overflow-hidden bg-[#EDE7DC] border border-[#D6CEBE]">
                {portraitFailed ? (
                  <div className="w-full h-full flex items-center justify-center font-display text-4xl text-[#57534E]">
                    {profile.authorName.slice(0, 1)}
                  </div>
                ) : (
                  <img
                    src={AUTHOR_PORTRAIT_URL}
                    alt={`Portrait of ${profile.authorName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <figcaption className="font-prose italic text-xs text-[#78716C] mt-3">
                {profile.authorName} — {profile.publicationName}, {profile.editionLabel}
              </figcaption>
            </figure>

            <dl className="mt-8 border-t border-[#D6CEBE] divide-y divide-[#E5DED2] text-sm">
              <div className="py-3 flex items-center justify-between">
                <dt className="text-[#78716C] font-mono text-xs">Published Essays</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">
                  {publishedArticles.length}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-[#78716C] font-mono text-xs">Technology</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">
                  {categoryCounts['Technology'] ?? 0}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-[#78716C] font-mono text-xs">Design</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">
                  {categoryCounts['Design'] ?? 0}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-[#78716C] font-mono text-xs">Personal Essays</dt>
                <dd className="font-mono text-[#1C1917] tabular-nums">
                  {categoryCounts['Personal Essays'] ?? 0}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-8">
            <div className="space-y-6 font-prose text-[17px] md:text-[18px] leading-[1.8] text-[#292524] max-w-[66ch]">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx} className={idx === 0 ? 'broadsheet-dropcap' : undefined}>
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-[#D6CEBE] max-w-[66ch]">
              <h2 className="font-mono text-xs text-[#78716C] mb-3">Colophon</h2>
              <p className="font-prose text-sm text-[#57534E] leading-relaxed">
                {profile.colophon}
              </p>
            </div>
          </div>
        </div>
      </section>

      <NewsletterStrip variant="band" idPrefix="about-news" />
    </div>
  );
}
