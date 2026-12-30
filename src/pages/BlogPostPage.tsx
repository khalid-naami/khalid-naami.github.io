import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Layout from '@theme/Layout';
import NotFoundPage from './404';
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

export default function BlogPostPage() {
  const location = useLocation();
  const { t } = useI18n();
  const cleanPath = location.pathname.replace(/\/+$/, '');
  const slugSegment = cleanPath.split('/').pop() || '';

  const postIndex = posts.findIndex(
    (p) => p.url === cleanPath || p.slug === slugSegment || p.url.endsWith(`/${slugSegment}`)
  );

  const post = postIndex !== -1 ? posts[postIndex] : null;

  useEffect(() => {
    if (post?.html?.includes('katex')) {
      import('katex/dist/katex.min.css');
    }
  }, [post]);

  if (!post) {
    return <NotFoundPage />;
  }

  const prevPost = postIndex < posts.length - 1 ? posts[postIndex + 1] : null;
  const nextPost = postIndex > 0 ? posts[postIndex - 1] : null;

  return (
    <Layout title={post.title} description={post.summary}>
      <main className="max-w-[820px] mx-auto px-4 py-10">
        <div className="mb-6">
          <Link to="/blog/" className="text-xs uppercase tracking-wider text-[var(--ifm-color-primary)] no-underline hover:underline">
            ← {t.blog.allArticles}
          </Link>
        </div>

        <article>
          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 normal-case tracking-normal leading-snug">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] mb-5">
              <div className="flex items-center gap-2">
                <img
                  src="/img/khalid_profile.webp"
                  alt="Khalid Naami"
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Khalid Naami</div>
                  <div>
                    {t.blog.founderOf}{' '}
                    <a
                      href="https://kronvex.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--ifm-color-primary)]"
                    >
                      KRONVEX
                    </a>
                  </div>
                </div>
              </div>
              <span>·</span>
              <time dateTime={post.date}>{post.date}</time>
              <span>·</span>
              <span>{post.reading_time} {t.blog.minRead}</span>
            </div>

            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blog/tags/${tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}/`}
                    className="text-xs px-2.5 py-0.5 rounded border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--ifm-color-primary)] no-underline"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {post.image && (
              <img
                src={post.image}
                alt={post.title}
                className="w-full max-h-[440px] object-cover rounded-xl border border-[var(--border-primary)]"
              />
            )}
          </header>

          <div
            className="markdown-body space-y-4 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i, '').replace(/<(\/?)h1(\s[^>]*)?>/gi, '<$1h2$2>') }}
          />
        </article>

        {/* Prev / Next Navigation */}
        <nav className="mt-12 pt-8 border-t border-[var(--border-primary)] grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevPost ? (
            <Link
              to={`${prevPost.url}/`}
              className="p-4 rounded-lg border border-[var(--border-primary)] hover:border-[var(--ifm-color-primary)] no-underline"
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">← {t.blog.olderPost}</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{prevPost.title}</div>
            </Link>
          ) : (
            <div />
          )}
          {nextPost && (
            <Link
              to={`${nextPost.url}/`}
              className="p-4 rounded-lg border border-[var(--border-primary)] hover:border-[var(--ifm-color-primary)] no-underline text-end"
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">{t.blog.newerPost} →</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{nextPost.title}</div>
            </Link>
          )}
        </nav>
      </main>
    </Layout>
  );
}
