import { useState, useRef, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import type { AppView } from '../types/blog';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  readingProgress?: number;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'home', label: 'Essays' },
  { view: 'archive', label: 'Archive' },
  { view: 'bookmarks', label: 'Bookmarks' },
  { view: 'about', label: 'About' },
];

export function Header({ activeView, onNavigate, readingProgress }: HeaderProps) {
  const { user, isOwner, profile, signIn, logout } = useBlog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function navigateAndClose(view: AppView) {
    setMobileOpen(false);
    setAccountOpen(false);
    onNavigate(view);
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#D6CEBE]">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => navigateAndClose('home')}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {profile.publicationName}
        </button>

        {/* Zone 2: 4 concise single-line links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view || (item.view === 'home' && activeView === 'essay');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => navigateAndClose(item.view)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1C1917]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#1E3A8A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {isOwner ? (
            <button
              type="button"
              onClick={() => navigateAndClose('studio')}
              className="hidden md:inline-flex items-center px-4 py-2 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              {activeView === 'studio' ? 'Studio' : 'Write'}
            </button>
          ) : user ? (
            <div ref={accountRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="px-4 py-2 border border-[#C9C0B0] text-sm font-medium text-[#1C1917] whitespace-nowrap shrink-0 hover:border-[#1C1917] transition-colors cursor-pointer"
              >
                Account
              </button>
              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 bg-[#FBF9F5] border border-[#D6CEBE] p-3 z-50"
                >
                  <p className="text-xs font-medium text-[#1C1917] truncate">
                    {user.displayName || 'Reader'}
                  </p>
                  <p className="text-xs text-[#78716C] truncate mb-3 pb-3 border-b border-[#E5DED2]">
                    {user.email}
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateAndClose('bookmarks')}
                    className="w-full text-left px-2 py-2 text-sm text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer"
                  >
                    Reading List
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      void logout();
                    }}
                    className="w-full text-left px-2 py-2 text-sm text-[#57534E] hover:bg-[#F2EDE4] hover:text-[#1C1917] transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signIn()}
              className="hidden md:inline-flex items-center px-4 py-2 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#172554] transition-colors cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Subtle reading progress rule */}
      {typeof readingProgress === 'number' && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-[#E5DED2]"
        >
          <div
            className="h-full bg-[#1E3A8A] transition-transform duration-150 ease-out origin-left"
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, readingProgress))})` }}
          />
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D6CEBE] bg-[#FBF9F5]">
          <nav aria-label="Mobile" className="px-6 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => navigateAndClose(item.view)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-left py-3 text-base font-medium border-b border-[#E5DED2] cursor-pointer min-h-[44px] ${
                    isActive ? 'text-[#1E3A8A]' : 'text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3 flex flex-col gap-2">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => navigateAndClose('studio')}
                  className="w-full py-3 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium cursor-pointer min-h-[44px]"
                >
                  Write &amp; Manage Essays
                </button>
              )}
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="w-full py-3 border border-[#C9C0B0] text-[#1C1917] text-sm font-medium cursor-pointer min-h-[44px]"
                >
                  Sign Out ({user.email})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signIn();
                  }}
                  className="w-full py-3 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium cursor-pointer min-h-[44px]"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
