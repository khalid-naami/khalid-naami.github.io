import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, FileText, Compass, CornerDownLeft } from 'lucide-react';
import blogPosts from '../generated/blog-data.json';

interface BlogPostItem {
  id: string;
  url: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
}

interface SearchResult {
  type: 'article' | 'page';
  title: string;
  subtitle: string;
  url: string;
  tags?: string[];
}

const SITE_PAGES: SearchResult[] = [
  { type: 'page', title: 'Blog', subtitle: 'All articles on quantitative finance, AI, data engineering, and macro', url: '/blog' },
  { type: 'page', title: 'Books to Read', subtitle: 'Reading wishlist and upcoming titles', url: '/books/to-read' },
  { type: 'page', title: 'Books Already Read', subtitle: 'Completed books on finance, engineering, and strategy', url: '/books/already-read' },
  { type: 'page', title: 'Intelligence Graph', subtitle: 'Interactive D3.js knowledge graph of research topics', url: '/intelligence' },
  { type: 'page', title: 'Zoro AI Chat', subtitle: 'Local RAG research assistant powered by site articles', url: '/chat' },
  { type: 'page', title: 'Interactive Game', subtitle: 'Playable browser game on khalidnaami.com', url: '/game' },
  { type: 'page', title: 'Resume — Experience', subtitle: 'Founder of KRONVEX, engineering and quant experience', url: '/resume/experience' },
  { type: 'page', title: 'Resume — Education', subtitle: 'Academic background and certifications', url: '/resume/education' },
  { type: 'page', title: 'Resume — Published Articles', subtitle: 'Featured essays and technical publications', url: '/resume/articles' },
  { type: 'page', title: 'Media — Interviews', subtitle: 'Interviews and recorded conversations', url: '/media/interviews' },
  { type: 'page', title: 'Media — News Mentions', subtitle: 'Press inquiries and media coverage', url: '/media/news-mentions' },
  { type: 'page', title: 'Media — Podcasts', subtitle: 'Podcast appearances', url: '/media/podcasts' },
  { type: 'page', title: 'Media — Webinars', subtitle: 'Technical workshops and webinars', url: '/media/webinars' },
  { type: 'page', title: 'About Me', subtitle: 'About Khalid Naami, Founder of KRONVEX', url: '/about' },
  { type: 'page', title: 'Contact', subtitle: 'Get in touch with Khalid Naami', url: '/contact' },
  { type: 'page', title: 'Privacy Policy', subtitle: 'Privacy, analytics, and data practices', url: '/privacy' },
  { type: 'page', title: 'Terms of Service', subtitle: 'Terms of use for khalidnaami.com', url: '/terms' },
  { type: 'page', title: 'Disclaimer', subtitle: 'Financial and educational content disclaimer', url: '/disclaimer' },
];

const posts = blogPosts as BlogPostItem[];

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...posts.slice(0, 5).map((p) => ({
          type: 'article' as const,
          title: p.title,
          subtitle: p.summary || p.date,
          url: p.url,
          tags: p.tags,
        })),
        ...SITE_PAGES.slice(0, 4),
      ];
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const matchesAll = (text: string) => terms.every((t) => text.includes(t));

    const matchedPosts: SearchResult[] = [];
    for (const p of posts) {
      const hay = `${p.title} ${p.summary || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
      if (matchesAll(hay)) {
        matchedPosts.push({
          type: 'article',
          title: p.title,
          subtitle: p.summary || p.date,
          url: p.url,
          tags: p.tags,
        });
      }
    }

    const matchedPages = SITE_PAGES.filter((page) =>
      matchesAll(`${page.title} ${page.subtitle} ${page.url}`.toLowerCase()),
    );

    return [...matchedPosts, ...matchedPages].slice(0, 12);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (url: string) => {
    onClose();
    navigate(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex].url);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search khalidnaami.com"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/65 backdrop-blur-xs px-4 pt-16 sm:pt-24"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-[620px] rounded-xl border border-[var(--border-primary)] bg-white dark:bg-black text-black dark:text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-primary)]">
          <Search size={18} aria-hidden="true" className="shrink-0 opacity-75" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, topics, books, pages..."
            aria-label="Search articles, topics, books, pages"
            className="w-full bg-transparent border-0 outline-none text-sm text-black dark:text-white placeholder:text-black/50 dark:placeholder:text-white/50"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded text-black dark:text-white hover:bg-black/10 dark:hover:bg-white/15 bg-transparent border-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() && (
            <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-black/60 dark:text-white/60">
              Quick Access
            </div>
          )}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-black/70 dark:text-white/70">
              No results found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="list-none p-0 m-0 space-y-1" style={{ listStyle: 'none', paddingLeft: 0 }}>
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={`${item.type}-${item.url}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item.url)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border-0 cursor-pointer flex items-start gap-3 transition-colors ${
                        isSelected
                          ? 'bg-black/10 dark:bg-white/15 text-black dark:text-white'
                          : 'bg-transparent text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 opacity-75">
                        {item.type === 'article' ? <FileText size={16} aria-hidden="true" /> : <Compass size={16} aria-hidden="true" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold truncate">{item.title}</span>
                        <span className="block text-xs opacity-70 truncate mt-0.5">{item.subtitle}</span>
                      </span>
                      <span className="shrink-0 self-center text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-[var(--border-primary)] opacity-70">
                        {item.type === 'article' ? 'Post' : 'Page'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 border-t border-[var(--border-primary)] flex items-center justify-between text-[11px] text-black/60 dark:text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <CornerDownLeft size={12} aria-hidden="true" /> Enter to open · ↑↓ to navigate
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
