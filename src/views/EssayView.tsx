import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Pencil, Trash2 } from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import { CoverArtwork } from '../components/CoverArtwork';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import {
  fetchCommentsForArticle,
  postComment,
  removeComment,
} from '../services/blogService';
import type { Article, ReaderComment } from '../types/blog';
import {
  extractHeadings,
  formatShortDate,
  validateCommentBody,
} from '../utils/blog';

interface EssayViewProps {
  article: Article;
  onBack: () => void;
  onOpenEssay: (article: Article) => void;
  onEditEssay: (article: Article) => void;
  onSelectTag: (tag: string) => void;
  onReadingProgress: (progress: number) => void;
}

export function EssayView({
  article,
  onBack,
  onOpenEssay,
  onEditEssay,
  onSelectTag,
  onReadingProgress,
}: EssayViewProps) {
  const {
    user,
    isOwner,
    publishedArticles,
    bookmarkedIds,
    toggleBookmark,
    signIn,
    notify,
  } = useBlog();

  const [comments, setComments] = useState<ReaderComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  const headings = useMemo(() => extractHeadings(article.body), [article.body]);
  const isSaved = bookmarkedIds.has(article.id);
  const isCloudArticle = !article.isSeed && article.status === 'published';

  const related = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.id !== article.id)
        .sort((a, b) => {
          const sameA = a.category === article.category ? 0 : 1;
          const sameB = b.category === article.category ? 0 : 1;
          return sameA - sameB || b.createdAtMs - a.createdAtMs;
        })
        .slice(0, 3),
    [publishedArticles, article.id, article.category]
  );

  // Track reading scroll depth
  useEffect(() => {
    function handleScroll() {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        onReadingProgress(0);
        return;
      }
      onReadingProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      onReadingProgress(0);
    };
  }, [article.id, onReadingProgress]);

  // Fetch comments for live cloud-published articles
  useEffect(() => {
    if (!isCloudArticle) {
      setComments([]);
      return;
    }
    let active = true;
    setLoadingComments(true);
    fetchCommentsForArticle(article.id)
      .then((list) => {
        if (active) setComments(list);
      })
      .catch(() => {
        if (active) setComments([]);
      })
      .finally(() => {
        if (active) setLoadingComments(false);
      });
    return () => {
      active = false;
    };
  }, [article.id, isCloudArticle]);

  async function handlePostComment(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      void signIn();
      return;
    }
    const validationError = validateCommentBody(commentBody);
    if (validationError) {
      setCommentError(validationError);
      return;
    }
    setCommentError(null);
    setSubmittingComment(true);
    try {
      const created = await postComment(
        article.id,
        user.uid,
        user.displayName || user.email?.split('@')[0] || 'Reader',
        commentBody
      );
      setComments((prev) => [created, ...prev]);
      setCommentBody('');
      notify('Your comment has been posted.', 'success');
    } catch {
      setCommentError('Could not post your comment right now. Please try again.');
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    try {
      await removeComment(article.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      notify('Comment removed.', 'info');
    } catch {
      notify('Could not delete this comment.', 'error');
    }
  }

  return (
    <article className="max-w-6xl mx-auto px-6 md:px-10 pt-8 md:pt-12 pb-10">
      {/* Top action strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5DED2]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Essays</span>
        </button>

        <div className="flex items-center gap-3">
          {isOwner && (
            <button
              type="button"
              onClick={() => onEditEssay(article)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9C0B0] text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Essay</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void toggleBookmark(article)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#1E3A8A] border-[#1E3A8A] text-[#FBF9F5]'
                : 'border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF9F5]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Bookmarked' : 'Bookmark'}</span>
          </button>
        </div>
      </div>

      {/* Article Header */}
      <header className="max-w-3xl mx-auto text-center pt-10 md:pt-14 pb-10">
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-[#78716C] tabular-nums mb-5">
          <span>{article.issueNumber}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#1E3A8A]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedDateLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readingMinutes} min read</span>
          {article.status === 'draft' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#78350F] font-semibold">Draft Preview</span>
            </>
          )}
        </div>

        <h1 className="font-display text-[clamp(2.1rem,4.8vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1917] mb-5">
          {article.title}
        </h1>

        {article.subtitle && (
          <p className="font-prose italic text-lg md:text-xl text-[#57534E] leading-relaxed mb-6">
            {article.subtitle}
          </p>
        )}

        <p className="text-sm text-[#57534E]">
          By <span className="font-medium text-[#1C1917]">{article.authorName}</span>
        </p>
      </header>

      {/* Cover Image with Figure Caption */}
      <figure className="max-w-4xl mx-auto mb-12 md:mb-16">
        <CoverArtwork
          coverKey={article.coverKey}
          alt={article.title}
          aspectClass="aspect-[16/9]"
          priority
        />
        {article.coverCaption && (
          <figcaption className="font-prose italic text-xs text-[#78716C] mt-3 text-center">
            {article.coverCaption}
          </figcaption>
        )}
      </figure>

      {/* Asymmetric Reading Canvas (70% prose / 30% margin rail) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start border-b border-[#D6CEBE] pb-16">
        <div className="lg:col-span-8 lg:pr-6">
          <MarkdownRenderer markdown={article.body} dropCap />

          {article.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[#E5DED2] flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
              <span className="font-mono">Filed under:</span>
              {article.tags.map((t, idx) => (
                <span key={t} className="inline-flex items-center gap-3">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => onSelectTag(t)}
                    className="text-[#1C1917] hover:text-[#1E3A8A] underline underline-offset-4 decoration-[#D6CEBE] hover:decoration-[#1E3A8A] cursor-pointer"
                  >
                    {t}
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Margin Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-10 border-t lg:border-t-0 lg:border-l border-[#E5DED2] pt-8 lg:pt-0 lg:pl-8">
          {headings.length > 0 && (
            <div>
              <h2 className="font-mono text-xs text-[#78716C] pb-2 border-b border-[#D6CEBE] mb-4">
                In This Essay
              </h2>
              <ul className="space-y-2.5 text-sm">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`block text-[#57534E] hover:text-[#1E3A8A] transition-colors leading-snug ${
                        h.level === 3 ? 'pl-4 text-xs' : ''
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {article.marginNotes.length > 0 && (
            <div>
              <h2 className="font-mono text-xs text-[#78716C] pb-2 border-b border-[#D6CEBE] mb-4">
                Margin Notes
              </h2>
              <ol className="space-y-4">
                {article.marginNotes.map((note, idx) => (
                  <li key={idx} className="text-sm font-prose text-[#57534E] leading-relaxed flex gap-3">
                    <span className="font-mono text-[11px] text-[#78350F] tabular-nums pt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div>
            <h2 className="font-mono text-xs text-[#78716C] pb-2 border-b border-[#D6CEBE] mb-4">
              Further Reading
            </h2>
            <ul className="space-y-4">
              {related.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onOpenEssay(item)}
                    className="text-left group cursor-pointer"
                  >
                    <p className="font-mono text-[11px] text-[#78716C] tabular-nums mb-0.5">
                      {item.category} · {item.readingMinutes} min
                    </p>
                    <p className="font-display text-base font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors leading-snug">
                      {item.title}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Reader Comments */}
      <section aria-labelledby="comments-heading" className="max-w-3xl pt-14">
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <h2 id="comments-heading" className="font-display text-2xl font-semibold text-[#1C1917]">
            Reader Notes
          </h2>
          {isCloudArticle && (
            <span className="font-mono text-xs text-[#78716C] tabular-nums">
              {comments.length} {comments.length === 1 ? 'response' : 'responses'}
            </span>
          )}
        </div>

        {!isCloudArticle ? (
          <div className="py-6 border-t border-b border-[#E5DED2]">
            <p className="font-prose text-sm text-[#57534E] leading-relaxed">
              Reader comments open once this essay is published to the cloud database.
              {isOwner
                ? ' Open the Writing Studio to load the starter essays into Cloud Firestore.'
                : ' Check back shortly once the author finishes syncing this edition.'}
            </p>
          </div>
        ) : (
          <>
            {user ? (
              <form onSubmit={handlePostComment} noValidate className="mb-10 pb-8 border-b border-[#E5DED2]">
                <label htmlFor="comment-textarea" className="block text-xs font-medium text-[#57534E] mb-2">
                  Add a note as {user.displayName || user.email}
                </label>
                <textarea
                  id="comment-textarea"
                  rows={4}
                  value={commentBody}
                  onChange={(e) => {
                    setCommentBody(e.target.value);
                    if (commentError) setCommentError(null);
                  }}
                  placeholder="Share a reflection, question, or counter-example..."
                  className="w-full bg-[#FBF9F5] border border-[#C9C0B0] p-3.5 text-sm font-prose text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none"
                />
                {commentError && (
                  <p role="alert" className="mt-2 text-xs text-[#991B1B] font-medium">
                    {commentError}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
                    {commentBody.length} / 2000
                  </span>
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="px-5 py-2.5 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submittingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-10 py-6 border-t border-b border-[#E5DED2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-prose text-sm text-[#57534E]">
                  Sign in with Google to join the conversation beneath this essay.
                </p>
                <button
                  type="button"
                  onClick={() => void signIn()}
                  className="px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In to Comment
                </button>
              </div>
            )}

            {loadingComments ? (
              <p className="text-sm text-[#78716C] font-prose italic">Loading reader notes...</p>
            ) : comments.length === 0 ? (
              <p className="text-sm text-[#78716C] font-prose italic">
                No responses yet. Leave the first note above.
              </p>
            ) : (
              <div className="divide-y divide-[#E5DED2]">
                {comments.map((comment) => {
                  const canDelete = Boolean(
                    user && (comment.authorId === user.uid || isOwner)
                  );
                  return (
                    <div key={comment.id} className="py-5">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <div className="text-xs text-[#78716C]">
                          <span className="font-medium text-[#1C1917]">
                            {comment.authorName}
                          </span>
                          <span className="mx-2" aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatShortDate(comment.createdAtMs)}
                          </span>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteComment(comment.id)}
                            aria-label={`Delete comment by ${comment.authorName}`}
                            className="text-xs text-[#78716C] hover:text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <p className="font-prose text-[15px] text-[#292524] leading-relaxed whitespace-pre-line">
                        {comment.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Bottom Next Dispatch strip */}
      {related[0] && (
        <div className="mt-16 pt-8 border-t-2 border-[#1C1917] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#78716C] mb-1">Next Essay</p>
            <button
              type="button"
              onClick={() => onOpenEssay(related[0])}
              className="font-display text-2xl font-semibold text-[#1C1917] hover:text-[#1E3A8A] transition-colors text-left cursor-pointer"
            >
              {related[0].title}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenEssay(related[0])}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1E3A8A] hover:text-[#172554] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Read Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </article>
  );
}
