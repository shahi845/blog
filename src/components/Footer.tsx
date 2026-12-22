import { useBlog } from '../context/BlogContext';
import type { AppView } from '../types/blog';
import { NewsletterStrip } from './NewsletterStrip';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { profile, user, isOwner, logout, signIn } = useBlog();

  return (
    <footer className="bg-[#FBF9F5] border-t border-[#D6CEBE] mt-20">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold text-[#1C1917] cursor-pointer"
          >
            {profile.publicationName}
          </button>
          <p className="font-prose text-sm text-[#57534E] leading-relaxed mt-3 max-w-sm">
            {profile.tagline}
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="font-mono text-xs text-[#78716C] mb-4">Index</p>
          <ul className="space-y-2.5 text-sm text-[#57534E]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Front Page
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Full Archive
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('bookmarks')}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Reading List
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                About &amp; Colophon
              </button>
            </li>
            {isOwner && (
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="hover:text-[#1E3A8A] transition-colors cursor-pointer"
                >
                  Writing Studio
                </button>
              </li>
            )}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="font-mono text-xs text-[#78716C] mb-3">Letter by Email</p>
          <p className="text-sm text-[#57534E] mb-4">
            Receive occasional dispatches when new essays are published.
          </p>
          <NewsletterStrip variant="compact" idPrefix="footer-news" />
        </div>
      </div>

      <div className="border-t border-[#E5DED2]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#78716C]">
          <span>
            © {new Date().getFullYear()} {profile.publicationName} · {profile.authorName}
          </span>
          <div className="flex items-center gap-4">
            <span>{profile.editionLabel}</span>
            <span aria-hidden="true">·</span>
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signIn()}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
