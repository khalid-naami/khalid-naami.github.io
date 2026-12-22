import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';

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
  const cleanPath = location.pathname.replace(/\/+$/, '');
  const slugSegment = cleanPath.split('/').pop() || '';

  const postIndex = posts.findIndex(
    (p) => p.url === cleanPath || p.slug === slugSegment || p.url.endsWith(`/${slugSegment}`)
  );

  if (postIndex === -1) {
    return (
      <Layout title="Article Not Found">
        <main className="max-w-[800px] mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
          <p className="mb-6 text-[var(--text-secondary)]">
            This article may have been moved or archived.
          </p>
          <Link to="/blog" className="text-[var(--ifm-color-primary)] underline">
            ← Back to Blog Archive
          </Link>
        </main>
      </Layout>
    );
  }

  const post = posts[postIndex];
  const prevPost = postIndex < posts.length - 1 ? posts[postIndex + 1] : null;
  const nextPost = postIndex > 0 ? posts[postIndex - 1] : null;

  return (
    <Layout title={post.title} description={post.summary}>
      <main className="max-w-[820px] mx-auto px-4 py-10">
        <div className="mb-6">
          <Link to="/blog" className="text-xs uppercase tracking-wider text-[var(--ifm-color-primary)] no-underline hover:underline">
            ← All Articles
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
                    Founder of{' '}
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
              <span>{post.reading_time} min read</span>
            </div>

            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blog/tags/${encodeURIComponent(tag)}`}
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
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </article>

        {/* Prev / Next Navigation */}
        <nav className="mt-12 pt-8 border-t border-[var(--border-primary)] grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevPost ? (
            <Link
              to={prevPost.url}
              className="p-4 rounded-lg border border-[var(--border-primary)] hover:border-[var(--ifm-color-primary)] no-underline"
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">← Older Post</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{prevPost.title}</div>
            </Link>
          ) : (
            <div />
          )}
          {nextPost && (
            <Link
              to={nextPost.url}
              className="p-4 rounded-lg border border-[var(--border-primary)] hover:border-[var(--ifm-color-primary)] no-underline text-right"
            >
              <div className="text-xs text-[var(--text-secondary)] mb-1">Newer Post →</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{nextPost.title}</div>
            </Link>
          )}
        </nav>
      </main>
    </Layout>
  );
}
