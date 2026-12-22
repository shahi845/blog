import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useBlog } from '../context/BlogContext';
import { COVER_MEDIA } from '../data/seedData';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { CoverArtwork } from '../components/CoverArtwork';
import {
  fetchSubscribersForOwner,
  removeSubscriber,
} from '../services/blogService';
import {
  CATEGORIES,
  COVER_KEYS,
  type Article,
  type ArticleFormValues,
  type ArticleStatus,
  type Category,
  type CoverKey,
  type SubscriberRecord,
} from '../types/blog';
import {
  countWords,
  estimateReadingMinutes,
  formatShortDate,
  validateArticleForm,
  type ArticleValidationErrors,
} from '../utils/blog';

interface StudioViewProps {
  initialEditArticle?: Article | null;
  onClearInitialEdit: () => void;
  onPreviewPublished: (article: Article) => void;
}

type StudioTab = 'articles' | 'profile' | 'subscribers';

function makeEmptyForm(nextIssueNumber: string): ArticleFormValues {
  return {
    title: '',
    subtitle: '',
    category: 'Technology',
    tagsInput: '',
    excerpt: '',
    body: '',
    marginNotesInput: '',
    coverKey: 'lead_desk',
    coverCaption: '',
    issueNumber: nextIssueNumber,
    featuredRank: 0,
    status: 'draft',
  };
}

function articleToForm(article: Article): ArticleFormValues {
  return {
    title: article.title,
    subtitle: article.subtitle,
    category: article.category,
    tagsInput: article.tags.join(', '),
    excerpt: article.excerpt,
    body: article.body,
    marginNotesInput: article.marginNotes.join('\n'),
    coverKey: article.coverKey,
    coverCaption: article.coverCaption,
    issueNumber: article.issueNumber,
    featuredRank: article.featuredRank,
    status: article.status,
  };
}

export function StudioView({
  initialEditArticle,
  onClearInitialEdit,
  onPreviewPublished,
}: StudioViewProps) {
  const {
    user,
    isOwner,
    articles,
    usingSeedFallback,
    profile,
    signIn,
    saveDraftOrPublish,
    deleteArticleById,
    loadSeedIntoCloud,
    updateProfile,
    notify,
  } = useBlog();

  const [tab, setTab] = useState<StudioTab>('articles');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [editing, setEditing] = useState<Article | null>(null);
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState<ArticleFormValues>(() => makeEmptyForm('No. 07'));
  const [errors, setErrors] = useState<ArticleValidationErrors>({});
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Subscribers
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  // Profile Editor
  const [profileForm, setProfileForm] = useState({
    publicationName: profile.publicationName,
    tagline: profile.tagline,
    editionLabel: profile.editionLabel,
    authorName: profile.authorName,
    authorRole: profile.authorRole,
    location: profile.location,
    bio: profile.bio,
    colophon: profile.colophon,
    websiteUrl: profile.websiteUrl,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setProfileForm({
      publicationName: profile.publicationName,
      tagline: profile.tagline,
      editionLabel: profile.editionLabel,
      authorName: profile.authorName,
      authorRole: profile.authorRole,
      location: profile.location,
      bio: profile.bio,
      colophon: profile.colophon,
      websiteUrl: profile.websiteUrl,
    });
  }, [profile]);

  useEffect(() => {
    if (initialEditArticle && isOwner) {
      setTab('articles');
      setEditing(initialEditArticle);
      setForm(articleToForm(initialEditArticle));
      setErrors({});
      setEditorMode('write');
      setComposing(true);
      onClearInitialEdit();
    }
  }, [initialEditArticle, isOwner, onClearInitialEdit]);

  useEffect(() => {
    if (tab !== 'subscribers' || !isOwner) return;
    let active = true;
    setLoadingSubs(true);
    fetchSubscribersForOwner()
      .then((list) => {
        if (active) setSubscribers(list);
      })
      .catch(() => {
        if (active) setSubscribers([]);
      })
      .finally(() => {
        if (active) setLoadingSubs(false);
      });
    return () => {
      active = false;
    };
  }, [tab, isOwner]);

  const filteredArticles = useMemo(() => {
    if (statusFilter === 'all') return articles;
    return articles.filter((a) => a.status === statusFilter);
  }, [articles, statusFilter]);

  const draftCount = articles.filter((a) => a.status === 'draft').length;
  const pubCount = articles.filter((a) => a.status === 'published').length;
  const wordCount = countWords(form.body);
  const readMins = estimateReadingMinutes(form.body);

  function openNewEssay() {
    const nextNum = String(articles.length + 1).padStart(2, '0');
    setEditing(null);
    setForm(makeEmptyForm(`No. ${nextNum}`));
    setErrors({});
    setEditorMode('write');
    setComposing(true);
  }

  function openEdit(article: Article) {
    setEditing(article);
    setForm(articleToForm(article));
    setErrors({});
    setEditorMode('write');
    setComposing(true);
  }

  function insertSnippet(before: string, after = '', placeholder = 'text') {
    const el = bodyRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, body: `${prev.body}\n${before}${placeholder}${after}` }));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = form.body.slice(start, end) || placeholder;
    const next =
      form.body.slice(0, start) + before + selected + after + form.body.slice(end);
    setForm((prev) => ({ ...prev, body: next }));
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  async function handleSave(targetStatus: ArticleStatus) {
    const nextValues: ArticleFormValues = { ...form, status: targetStatus };
    const validationErrors = validateArticleForm(nextValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setEditorMode('write');
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await saveDraftOrPublish(nextValues, editing ?? undefined);
      setComposing(false);
      setEditing(null);
    } catch {
      notify('Could not save your essay. Please check your connection and try again.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteArticleById(id);
      setConfirmDeleteId(null);
    } catch {
      notify('Could not delete the essay.', 'error');
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await loadSeedIntoCloud();
    } catch {
      notify('Could not load sample essays right now.', 'error');
    } finally {
      setSeeding(false);
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (profileForm.publicationName.trim().length < 2 || profileForm.bio.trim().length < 20) {
      notify('Please include a publication name and a bio of at least 20 characters.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
    } catch {
      notify('Could not update journal profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRemoveSubscriber(id: string) {
    try {
      await removeSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      notify('Subscriber removed.', 'info');
    } catch {
      notify('Could not remove subscriber.', 'error');
    }
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-6 md:px-10 py-20 text-center">
        <p className="font-mono text-xs text-[#78716C] mb-3">Author Desk</p>
        <h1 className="font-display text-4xl font-semibold text-[#1C1917] mb-4">
          Writing Studio
        </h1>
        <p className="font-prose text-[#57534E] leading-relaxed mb-8">
          Sign in with the journal owner Google account to draft essays, manage
          publications, edit your bio, and view newsletter subscribers.
        </p>
        <button
          type="button"
          onClick={() => void signIn()}
          className="px-6 py-3 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium hover:bg-[#172554] transition-colors cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="max-w-2xl mx-auto px-6 md:px-10 py-20 text-center">
        <p className="font-mono text-xs text-[#78716C] mb-3">Restricted Area</p>
        <h1 className="font-display text-3xl font-semibold text-[#1C1917] mb-4">
          Owner Access Required
        </h1>
        <p className="font-prose text-[#57534E] leading-relaxed">
          You are signed in as <span className="font-medium text-[#1C1917]">{user.email}</span>.
          Publishing, draft management, and newsletter tools are restricted to the
          journal owner account. You can still bookmark essays and post comments across the site.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 md:py-14">
      <div className="pb-6 border-b-2 border-[#1C1917] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#78716C] mb-2">Publisher Desk</p>
          <h1 className="font-display text-4xl font-semibold text-[#1C1917]">
            Writing Studio
          </h1>
        </div>

        {!composing && tab === 'articles' && (
          <div className="flex flex-wrap items-center gap-3">
            {usingSeedFallback && (
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeed()}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1E3A8A] text-[#1E3A8A] text-sm font-medium hover:bg-[#1E3A8A] hover:text-[#FBF9F5] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{seeding ? 'Importing...' : 'Load Sample Essays to Cloud'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={openNewEssay}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Essay</span>
            </button>
          </div>
        )}
      </div>

      {/* Studio Tabs */}
      {!composing && (
        <div role="tablist" aria-label="Studio sections" className="flex items-center gap-6 py-4 border-b border-[#E5DED2]">
          {([
            { id: 'articles', label: `Essays & Drafts (${articles.length})` },
            { id: 'profile', label: 'Journal Profile' },
            { id: 'subscribers', label: 'Subscribers' },
          ] as const).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                  active ? 'text-[#1E3A8A]' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#1E3A8A]" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Editor View */}
      {composing && (
        <div className="pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5DED2]">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setEditorMode('write')}
                className={`inline-flex items-center gap-1.5 text-sm font-medium pb-1 border-b-2 cursor-pointer ${
                  editorMode === 'write'
                    ? 'border-[#1E3A8A] text-[#1E3A8A]'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Compose</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('preview')}
                className={`inline-flex items-center gap-1.5 text-sm font-medium pb-1 border-b-2 cursor-pointer ${
                  editorMode === 'preview'
                    ? 'border-[#1E3A8A] text-[#1E3A8A]'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </button>
              <span className="font-mono text-xs text-[#78716C] tabular-nums hidden sm:inline">
                {wordCount} words · {readMins} min read
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setComposing(false);
                  setEditing(null);
                  setErrors({});
                }}
                className="px-4 py-2 text-sm text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className="px-4 py-2 border border-[#1C1917] text-sm font-medium text-[#1C1917] hover:bg-[#F2EDE4] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('published')}
                className="px-5 py-2 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium hover:bg-[#172554] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Publishing...' : 'Publish Essay'}
              </button>
            </div>
          </div>

          {editorMode === 'preview' ? (
            <div className="max-w-3xl mx-auto py-10">
              <p className="font-mono text-xs text-[#78716C] text-center mb-4">
                {form.issueNumber} · {form.category} · {readMins} min read
              </p>
              <h2 className="font-display text-4xl font-semibold text-[#1C1917] text-center mb-4">
                {form.title || 'Untitled Essay'}
              </h2>
              {form.subtitle && (
                <p className="font-prose italic text-lg text-[#57534E] text-center mb-8">
                  {form.subtitle}
                </p>
              )}
              <div className="mb-10">
                <CoverArtwork
                  coverKey={form.coverKey}
                  alt={form.title || 'Essay preview cover'}
                  aspectClass="aspect-[16/9]"
                />
                {form.coverCaption && (
                  <p className="font-prose italic text-xs text-[#78716C] mt-2 text-center">
                    {form.coverCaption}
                  </p>
                )}
              </div>
              <MarkdownRenderer
                markdown={form.body || 'Start composing to see your essay formatted here.'}
                dropCap
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <label htmlFor="ed-title" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Headline *
                  </label>
                  <input
                    id="ed-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Enter an essay headline"
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-4 py-3 font-display text-2xl text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                  />
                  {errors.title && (
                    <p role="alert" className="mt-1.5 text-xs text-[#991B1B]">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ed-subtitle" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Subtitle / Deck
                  </label>
                  <input
                    id="ed-subtitle"
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                    placeholder="A concise supporting sentence beneath the headline"
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-4 py-2.5 text-sm font-prose italic text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                  />
                  {errors.subtitle && (
                    <p role="alert" className="mt-1.5 text-xs text-[#991B1B]">{errors.subtitle}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ed-excerpt" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Front-Page Excerpt *
                  </label>
                  <textarea
                    id="ed-excerpt"
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                    placeholder="Summarize the essay in one or two crisp sentences..."
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-4 py-2.5 text-sm font-prose text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                  />
                  {errors.excerpt && (
                    <p role="alert" className="mt-1.5 text-xs text-[#991B1B]">{errors.excerpt}</p>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="ed-body" className="text-xs font-medium text-[#57534E]">
                      Essay Manuscript (Markdown) *
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      {[
                        { label: 'H2', action: () => insertSnippet('\n## ', '\n', 'Heading') },
                        { label: 'Bold', action: () => insertSnippet('**', '**', 'bold') },
                        { label: 'Italic', action: () => insertSnippet('*', '*', 'italic') },
                        { label: 'Quote', action: () => insertSnippet('\n> ', '\n', 'Pull quote') },
                        { label: 'List', action: () => insertSnippet('\n- ', '\n', 'Item') },
                        { label: 'Code', action: () => insertSnippet('`', '`', 'code') },
                      ].map((tool) => (
                        <button
                          key={tool.label}
                          type="button"
                          onClick={tool.action}
                          className="px-2 py-1 border border-[#D6CEBE] bg-[#F2EDE4] text-[#1C1917] hover:border-[#1E3A8A] cursor-pointer"
                        >
                          {tool.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    ref={bodyRef}
                    id="ed-body"
                    rows={18}
                    value={form.body}
                    onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
                    placeholder="Begin writing your essay. Use ## for sections, > for pull quotes, and **bold** or *italic* inline."
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] p-4 text-[15px] font-mono leading-relaxed text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
                  />
                  {errors.body && (
                    <p role="alert" className="mt-1.5 text-xs text-[#991B1B]">{errors.body}</p>
                  )}
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-5 lg:border-l lg:border-[#E5DED2] lg:pl-8">
                <h2 className="font-mono text-xs text-[#78716C] pb-2 border-b border-[#D6CEBE]">
                  Edition Details
                </h2>

                <div>
                  <label htmlFor="ed-category" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Category Desk
                  </label>
                  <select
                    id="ed-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as Category }))
                    }
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ed-issue" className="block text-xs font-medium text-[#57534E] mb-1.5">
                      Issue No.
                    </label>
                    <input
                      id="ed-issue"
                      type="text"
                      value={form.issueNumber}
                      onChange={(e) => setForm((p) => ({ ...p, issueNumber: e.target.value }))}
                      placeholder="No. 07"
                      className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm font-mono text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ed-rank" className="block text-xs font-medium text-[#57534E] mb-1.5">
                      Feature Rank
                    </label>
                    <input
                      id="ed-rank"
                      type="number"
                      min={0}
                      max={10}
                      value={form.featuredRank}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, featuredRank: Number(e.target.value) || 0 }))
                      }
                      className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm font-mono tabular-nums text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>
                {errors.issueNumber && (
                  <p role="alert" className="text-xs text-[#991B1B]">{errors.issueNumber}</p>
                )}

                <div>
                  <label htmlFor="ed-tags" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    id="ed-tags"
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) => setForm((p) => ({ ...p, tagsInput: e.target.value }))}
                    placeholder="Software, Craft, Typography"
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ed-cover" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Cover Artwork
                  </label>
                  <select
                    id="ed-cover"
                    value={form.coverKey}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, coverKey: e.target.value as CoverKey }))
                    }
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  >
                    {COVER_KEYS.map((key) => (
                      <option key={key} value={key}>{COVER_MEDIA[key].label}</option>
                    ))}
                  </select>
                  <div className="mt-2.5">
                    <CoverArtwork
                      coverKey={form.coverKey}
                      alt="Selected artwork preview"
                      aspectClass="aspect-[16/10]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ed-caption" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Figure Caption
                  </label>
                  <input
                    id="ed-caption"
                    type="text"
                    value={form.coverCaption}
                    onChange={(e) => setForm((p) => ({ ...p, coverCaption: e.target.value }))}
                    placeholder="Fig. 7 — Desk notes in morning light."
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ed-notes" className="block text-xs font-medium text-[#57534E] mb-1.5">
                    Margin Notes (one per line)
                  </label>
                  <textarea
                    id="ed-notes"
                    rows={4}
                    value={form.marginNotesInput}
                    onChange={(e) => setForm((p) => ({ ...p, marginNotesInput: e.target.value }))}
                    placeholder="Short side notes displayed alongside the essay."
                    className="w-full bg-[#FBF9F5] border border-[#C9C0B0] p-3 text-xs font-prose text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
              </aside>
            </div>
          )}
        </div>
      )}

      {/* Articles & Drafts Manager */}
      {!composing && tab === 'articles' && (
        <div className="pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5DED2]">
            <div className="flex items-center gap-5 text-sm">
              {([
                { id: 'all', label: `All (${articles.length})` },
                { id: 'published', label: `Published (${pubCount})` },
                { id: 'draft', label: `Drafts (${draftCount})` },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`cursor-pointer ${
                    statusFilter === f.id
                      ? 'text-[#1E3A8A] font-semibold'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {usingSeedFallback && (
              <p className="text-xs text-[#78350F]">
                Currently showing starter essays locally until imported to Cloud Firestore.
              </p>
            )}
          </div>

          <div className="divide-y divide-[#E5DED2] border-b border-[#E5DED2]">
            {filteredArticles.length === 0 ? (
              <div className="py-14 text-center text-sm text-[#78716C] font-prose italic">
                No {statusFilter === 'draft' ? 'drafts' : 'essays'} here yet.
              </div>
            ) : (
              filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78716C] tabular-nums mb-1">
                      <span>{article.issueNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          article.status === 'published'
                            ? 'text-[#14532D]'
                            : 'text-[#78350F]'
                        }
                      >
                        {article.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingMinutes} min read</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#1C1917] truncate">
                      {article.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewPublished(article)}
                      className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(article)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#C9C0B0] text-xs font-medium text-[#1C1917] hover:border-[#1E3A8A] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {!article.isSeed && (
                      confirmDeleteId === article.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleDelete(article.id)}
                            className="px-2.5 py-1.5 bg-[#991B1B] text-[#FBF9F5] text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-[#57534E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(article.id)}
                          aria-label={`Delete "${article.title}"`}
                          className="p-1.5 text-[#78716C] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Journal Profile Editor */}
      {!composing && tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="pt-8 max-w-2xl space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-medium text-[#57534E] mb-1.5">
                Publication Name
              </label>
              <input
                id="pf-name"
                type="text"
                value={profileForm.publicationName}
                onChange={(e) => setProfileForm((p) => ({ ...p, publicationName: e.target.value }))}
                className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-edition" className="block text-xs font-medium text-[#57534E] mb-1.5">
                Edition Line
              </label>
              <input
                id="pf-edition"
                type="text"
                value={profileForm.editionLabel}
                onChange={(e) => setProfileForm((p) => ({ ...p, editionLabel: e.target.value }))}
                className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-tagline" className="block text-xs font-medium text-[#57534E] mb-1.5">
              Masthead Tagline
            </label>
            <input
              id="pf-tagline"
              type="text"
              value={profileForm.tagline}
              onChange={(e) => setProfileForm((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-author" className="block text-xs font-medium text-[#57534E] mb-1.5">
                Author Name
              </label>
              <input
                id="pf-author"
                type="text"
                value={profileForm.authorName}
                onChange={(e) => setProfileForm((p) => ({ ...p, authorName: e.target.value }))}
                className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-role" className="block text-xs font-medium text-[#57534E] mb-1.5">
                Author Role
              </label>
              <input
                id="pf-role"
                type="text"
                value={profileForm.authorRole}
                onChange={(e) => setProfileForm((p) => ({ ...p, authorRole: e.target.value }))}
                className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-location" className="block text-xs font-medium text-[#57534E] mb-1.5">
              Desk / Location Label
            </label>
            <input
              id="pf-location"
              type="text"
              value={profileForm.location}
              onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
              className="w-full bg-[#FBF9F5] border border-[#C9C0B0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pf-bio" className="block text-xs font-medium text-[#57534E] mb-1.5">
              About Page Biography (separate paragraphs with blank lines)
            </label>
            <textarea
              id="pf-bio"
              rows={7}
              value={profileForm.bio}
              onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full bg-[#FBF9F5] border border-[#C9C0B0] p-3 text-sm font-prose leading-relaxed text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pf-colophon" className="block text-xs font-medium text-[#57534E] mb-1.5">
              Colophon Note
            </label>
            <textarea
              id="pf-colophon"
              rows={3}
              value={profileForm.colophon}
              onChange={(e) => setProfileForm((p) => ({ ...p, colophon: e.target.value }))}
              className="w-full bg-[#FBF9F5] border border-[#C9C0B0] p-3 text-sm font-prose text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {savingProfile ? 'Saving...' : 'Save Journal Profile'}
          </button>
        </form>
      )}

      {/* Subscribers List (Owner-Only) */}
      {!composing && tab === 'subscribers' && (
        <div className="pt-8 max-w-2xl">
          <div className="pb-4 border-b border-[#E5DED2] flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              Dispatch Subscribers
            </h2>
            <span className="font-mono text-xs text-[#78716C] tabular-nums">
              {subscribers.length} total
            </span>
          </div>
          {loadingSubs ? (
            <p className="py-10 text-sm text-[#78716C] font-prose italic">Loading subscribers...</p>
          ) : subscribers.length === 0 ? (
            <p className="py-10 text-sm text-[#78716C] font-prose italic">
              No newsletter subscribers recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E5DED2] border-b border-[#E5DED2]">
              {subscribers.map((sub) => (
                <div key={sub.id} className="py-4 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="text-[#1C1917] font-medium">{sub.email}</p>
                    <p className="font-mono text-xs text-[#78716C] tabular-nums">
                      Joined {formatShortDate(sub.subscribedAtMs)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveSubscriber(sub.id)}
                    className="text-xs text-[#78716C] hover:text-[#991B1B] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
