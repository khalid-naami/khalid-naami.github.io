import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';
import { useI18n } from '../i18n/I18nContext';

interface BlogPost {
  id: string;
  url: string;
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  date: string;
  date_modified: string;
  tags: string[];
  word_count: number;
  reading_time: number;
  html: string;
}

const posts = blogPosts as BlogPost[];
const CATEGORIES = ['All', 'Science & Technology', 'Global Economy'];

export default function BlogListPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTag = searchParams.get('tag') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(initialTag);
  const [query, setQuery] = useState('');

  const categoryLabel = (cat: string) => {
    if (cat === 'All') return t.blog.categories.all;
    if (cat === 'Science & Technology') return t.blog.categories.scienceTech;
    if (cat === 'Global Economy') return t.blog.categories.globalEconomy;
    return cat;
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' ||
        post.tags.some((t) => t.toLowerCase() === selectedCategory.toLowerCase());
      if (!matchesCat) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, query]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ tag: cat });
    }
  };

  return (
    <Layout
      title="Blog"
      description="Articles on Quantitative Finance, Python & C++ engineering, Financial AI, and Global Macro by Khalid Naami, Founder & CEO of KRONVEX."
    >
      <main className="max-w-[960px] mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2">{t.blog.archiveTitle}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.blog.archiveSubtitle} — {posts.length} {t.blog.articlesCount}.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`px-3.5 py-1.5 text-xs uppercase tracking-wider rounded border cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[var(--ifm-color-primary)] text-white dark:text-black border-transparent font-semibold'
                    : 'bg-transparent text-[var(--text-primary)] border-[var(--border-primary)] hover:border-[var(--ifm-color-primary)]'
                }`}
              >
                {categoryLabel(cat)}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.blog.searchPlaceholder}
            aria-label={t.blog.searchPlaceholder}
            className="w-full sm:w-64 px-3 py-1.5 text-sm rounded border border-[var(--border-primary)] bg-[var(--background-secondary)] text-[var(--text-primary)]"
          />
        </div>

        {/* Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col rounded-lg border border-[var(--border-primary)] bg-[var(--background-secondary)] overflow-hidden hover:border-[var(--ifm-color-primary)] transition-colors"
            >
              {post.image && (
                <Link to={`${post.url}/`} className="block overflow-hidden h-48 bg-black/10 no-underline">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] mb-2">
                  <time dateTime={post.date}>{post.date}</time>
                  <span>·</span>
                  <span>{post.reading_time} {t.blog.minRead}</span>
                </div>
                <h2 className="text-base font-semibold mb-2 normal-case tracking-normal">
                  <Link
                    to={`${post.url}/`}
                    className="text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)] no-underline"
                  >
                    {post.title}
                  </Link>
                </h2>
                {post.summary && (
                  <p className="text-xs text-[var(--text-secondary)] mb-4 line-clamp-3 flex-1">
                    {post.summary}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/blog/tags/${tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}/`}
                      className="text-[11px] px-2 py-0.5 rounded border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--ifm-color-primary)] no-underline"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <p className="text-center py-12 text-[var(--text-secondary)]">
            {t.blog.noMatch}
          </p>
        )}
      </main>
    </Layout>
  );
}
