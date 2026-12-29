import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  Layers,
  Network,
  PenLine,
  PlayCircle,
  Search,
  X,
} from 'lucide-react';
import blogPosts from '../generated/blog-data.json';
import { useI18n } from '../i18n/I18nContext';

type SearchCategory = 'all' | 'blog' | 'books' | 'media' | 'resume' | 'lab' | 'pages';

interface BlogPostItem {
  id: string;
  url: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
}

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  badge: string;
  title: string;
  subtitle: string;
  to: string;
  keywords: string;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const STATIC_ENTRIES: SearchEntry[] = [
  // Books
  {
    id: 'books-to-read',
    category: 'books',
    badge: 'Books',
    title: 'Books to Read',
    subtitle: 'Curated reading wishlist on quantitative finance, AI, systems, and strategy',
    to: '/books/to-read/',
    keywords: 'books to read wishlist reading list finance engineering economics',
  },
  {
    id: 'books-already-read',
    category: 'books',
    badge: 'Books',
    title: 'Books Already Read',
    subtitle: 'Completed books and notes on markets, startups, and technical mastery',
    to: '/books/already-read/',
    keywords: 'books already read completed library reviews finance startups',
  },
  // Media
  {
    id: 'media-interviews',
    category: 'media',
    badge: 'Media',
    title: 'Interviews',
    subtitle: 'Interviews and recorded conversations with Khalid Naami',
    to: '/media/interviews/',
    keywords: 'media interviews talks conversations video',
  },
  {
    id: 'media-news',
    category: 'media',
    badge: 'Media',
    title: 'News Mentions',
    subtitle: 'Press coverage and media inquiries for Khalid Naami & KRONVEX',
    to: '/media/news-mentions/',
    keywords: 'media news mentions press coverage kronvex',
  },
  {
    id: 'media-podcasts',
    category: 'media',
    badge: 'Media',
    title: 'Podcasts',
    subtitle: 'Podcast appearances and audio discussions',
    to: '/media/podcasts/',
    keywords: 'media podcasts audio episodes',
  },
  {
    id: 'media-webinars',
    category: 'media',
    badge: 'Media',
    title: 'Webinars',
    subtitle: 'Technical workshops and live sessions',
    to: '/media/webinars/',
    keywords: 'media webinars workshops presentations',
  },
  // Resume
  {
    id: 'resume-experience',
    category: 'resume',
    badge: 'Resume',
    title: 'Experience',
    subtitle: 'Founder & CEO of KRONVEX — quantitative engineering, AI systems, and cross-platform apps',
    to: '/resume/experience/',
    keywords: 'resume experience cv career kronvex founder quant engineering',
  },
  {
    id: 'resume-education',
    category: 'resume',
    badge: 'Resume',
    title: 'Education',
    subtitle: 'Academic background in business administration, macroeconomics, and data analysis',
    to: '/resume/education/',
    keywords: 'resume education university degrees certifications macroeconomics',
  },
  {
    id: 'resume-articles',
    category: 'resume',
    badge: 'Resume',
    title: 'Published Articles',
    subtitle: 'Selected technical essays and quantitative research publications',
    to: '/resume/articles/',
    keywords: 'resume published articles essays writing publications',
  },
  // Interactive Lab
  {
    id: 'lab-intelligence',
    category: 'lab',
    badge: 'Lab',
    title: 'Intelligence Graph',
    subtitle: 'Interactive D3.js knowledge graph connecting research domains and articles',
    to: '/intelligence/',
    keywords: 'intelligence knowledge graph d3 visualization network nodes research',
  },
  {
    id: 'lab-chat',
    category: 'lab',
    badge: 'Lab',
    title: 'Zoro AI Chat',
    subtitle: 'Local Ollama RAG research assistant answering questions from site articles',
    to: '/chat/',
    keywords: 'chat zoro ai ollama rag assistant local llm',
  },
  {
    id: 'lab-game',
    category: 'lab',
    badge: 'Lab',
    title: 'Interactive Game',
    subtitle: 'Playable browser game built directly into khalidnaami.com',
    to: '/game/',
    keywords: 'game arcade interactive pokemon play',
  },
  {
    id: 'lab-mcp',
    category: 'lab',
    badge: 'MCP',
    title: 'MCP Server (Code Mode)',
    subtitle: 'Connect any AI agent to khalidnaami.com in ~433 tokens via Streamable HTTP or local stdio',
    to: '/mcp/',
    keywords: 'mcp model context protocol code mode server agent claude cursor antigravity lobehub api json-rpc',
  },
  {
    id: 'lab-cli',
    category: 'lab',
    badge: 'CLI',
    title: 'Official Terminal CLI (khalidnaami)',
    subtitle: 'Zero-dependency Node.js CLI for khalidnaami.com: Zoro AI, Intelligence Graph, Mewtwo game, live MCP & Quant Greeks',
    to: '/cli/',
    keywords: 'cli terminal khalidnaami kn zoro graph mewtwo game greeks black scholes kelly sharpe repl nodejs mcp',
  },
  // Core Pages
  {
    id: 'page-blog',
    category: 'pages',
    badge: 'Page',
    title: 'Blog Articles',
    subtitle: 'All research articles on quantitative finance, Python, AI, and global macro',
    to: '/blog/',
    keywords: 'blog articles posts writing archive macro python finance',
  },
  {
    id: 'page-about',
    category: 'pages',
    badge: 'Page',
    title: 'About Me',
    subtitle: 'About Khalid Naami, Founder & CEO of KRONVEX',
    to: '/about/',
    keywords: 'about bio khalid naami kronvex founder profile',
  },
  {
    id: 'page-contact',
    category: 'pages',
    badge: 'Page',
    title: 'Contact',
    subtitle: 'Reach out for research inquiries, partnerships, or collaborations',
    to: '/contact/',
    keywords: 'contact email reach out inquiries kronvex',
  },
  {
    id: 'page-privacy',
    category: 'pages',
    badge: 'Legal',
    title: 'Privacy Policy',
    subtitle: 'Privacy, cookies, and data handling policy for khalidnaami.com',
    to: '/privacy/',
    keywords: 'privacy policy cookies gdpr data legal',
  },
  {
    id: 'page-terms',
    category: 'pages',
    badge: 'Legal',
    title: 'Terms of Service',
    subtitle: 'Terms and conditions for using khalidnaami.com',
    to: '/terms/',
    keywords: 'terms service conditions legal',
  },
  {
    id: 'page-disclaimer',
    category: 'pages',
    badge: 'Legal',
    title: 'Disclaimer',
    subtitle: 'Educational and financial research disclaimer',
    to: '/disclaimer/',
    keywords: 'disclaimer financial advice educational risk legal',
  },
];

const CATEGORY_TABS: SearchCategory[] = ['all', 'blog', 'books', 'media', 'resume', 'lab', 'pages'];

function CategoryIcon({ category }: { category: SearchEntry['category'] }) {
  switch (category) {
    case 'blog':
      return <PenLine className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />;
    case 'books':
      return <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />;
    case 'media':
      return <PlayCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />;
    case 'resume':
      return <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />;
    case 'lab':
      return <Network className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />;
    default:
      return <Compass className="w-4 h-4 text-black/70 dark:text-white/70 shrink-0" aria-hidden="true" />;
  }
}

const posts = blogPosts as BlogPostItem[];

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIdx, setActiveIdx] = useState(0);

  const index = useMemo<SearchEntry[]>(() => {
    const blogEntries: SearchEntry[] = posts.map((p) => ({
      id: `blog-${p.id}`,
      category: 'blog',
      badge: p.tags?.[0] || 'Blog',
      title: p.title,
      subtitle: p.summary || p.date,
      to: `${p.url.replace(/\/+$/, '')}/`,
      keywords: [p.title, p.summary, p.date, ...(p.tags || [])].join(' ').toLowerCase(),
    }));
    return [...blogEntries, ...STATIC_ENTRIES];
  }, []);

  const results = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const pool = category === 'all' ? index : index.filter((item) => item.category === category);

    if (tokens.length === 0) {
      if (category !== 'all') return pool.slice(0, 12);
      return [
        ...index.filter((i) => i.category === 'blog').slice(0, 4),
        ...STATIC_ENTRIES.filter((p) =>
          ['lab-intelligence', 'lab-chat', 'books-to-read', 'resume-experience', 'page-about'].includes(p.id),
        ),
      ];
    }

    const scored = pool
      .map((item) => {
        const titleLower = item.title.toLowerCase();
        const hay = `${titleLower} ${item.keywords}`;
        let score = 0;
        for (const tok of tokens) {
          if (!hay.includes(tok)) return null;
          if (titleLower.startsWith(tok)) score += 12;
          else if (titleLower.includes(tok)) score += 7;
          else score += 2;
        }
        return { item, score };
      })
      .filter((x): x is { item: SearchEntry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 18).map((x) => x.item);
  }, [query, category, index]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const goToResult = (entry: SearchEntry) => {
    onClose();
    setQuery('');
    navigate(entry.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      goToResult(results[activeIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.search}
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-300/90 dark:border-slate-700/80 bg-white dark:bg-[#0B1120] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.nav.search}
            className="w-full bg-transparent border-0 text-sm sm:text-base text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-mono px-2 py-1 rounded text-black dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border-0 bg-transparent cursor-pointer transition"
            >
              {t.search.clear}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.search.close}
            className="p-1.5 rounded-lg text-black dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border-0 bg-transparent cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 overflow-x-auto border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-[#070B14]/80">
          {CATEGORY_TABS.map((tabId) => {
            const active = category === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setCategory(tabId)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold whitespace-nowrap border-0 cursor-pointer transition ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-transparent text-black dark:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {t.search.tabs[tabId]}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {results.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <Layers className="w-6 h-6 mx-auto text-slate-400" aria-hidden="true" />
              <p className="text-sm font-semibold text-black dark:text-white m-0">
                {t.search.noMatchesPrefix} &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 m-0">
                {t.search.tryKeywords} <span className="font-mono">Python</span>, <span className="font-mono">Numba</span>,{' '}
                <span className="font-mono">Polars</span>, <span className="font-mono">Credit</span>, <span className="font-mono">Macro</span>.
              </p>
            </div>
          ) : (
            results.map((entry, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => goToResult(entry)}
                  className={`w-full text-start px-4 py-3 flex items-start justify-between gap-3 border-0 cursor-pointer transition ${
                    isSelected
                      ? 'bg-sky-500/10 dark:bg-sky-500/15'
                      : 'bg-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5">
                      <CategoryIcon category={entry.category} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-black dark:text-white truncate">
                          {entry.title}
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                          {entry.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1 mt-0.5 m-0">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition ${
                      isSelected ? 'text-sky-600 dark:text-sky-400 translate-x-0.5' : 'text-slate-400 opacity-50'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070B14]/80 flex items-center justify-between text-[11px] font-mono text-slate-700 dark:text-slate-300">
          <span>
            {query.trim()
              ? `${results.length} ${results.length === 1 ? t.search.resultSingular : t.search.resultPlural}`
              : t.search.quickPicks}
          </span>
          <span className="hidden sm:inline">{t.search.navHint}</span>
        </div>
      </div>
    </div>
  );
}
