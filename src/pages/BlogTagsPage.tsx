import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';
import { useI18n } from '../i18n/I18nContext';

interface BlogPost {
  id: string;
  url: string;
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  reading_time: number;
}

const posts = blogPosts as BlogPost[];

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function BlogTagsPage() {
  const { tag } = useParams();
  const { t } = useI18n();
  const decodedTag = tag ? decodeURIComponent(tag) : null;

  const tagCounts = new Map<string, number>();
  for (const post of posts) {
    for (const t of post.tags) {
      tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    }
  }
  const allTags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]);

  if (decodedTag) {
    const wanted = slugify(decodedTag);
    const matching = posts.filter((p) => p.tags.some((t) => slugify(t) === wanted));
    if (matching.length === 0) return <Navigate to="/blog/tags/" replace />;
    const label = allTags.find(([n]) => slugify(n) === wanted)?.[0] || decodedTag;
    return (
      <Layout title={`Tag: ${label}`} description={`Articles tagged ${label} by Khalid Naami.`}>
        <main className="max-w-[860px] mx-auto px-4 py-10">
          <Link to="/blog/tags/" className="text-xs uppercase text-[var(--ifm-color-primary)] no-underline hover:underline">
            ← {t.blog.allTags}
          </Link>
          <h1 className="text-2xl font-bold mt-3 mb-6">
            {matching.length} {t.blog.articlesTagged} &ldquo;{label}&rdquo;
          </h1>
          <div className="space-y-4">
            {matching.map((post) => (
              <div key={post.id} className="p-4 rounded-lg border border-[var(--border-primary)] bg-[var(--background-secondary)]">
                <div className="text-xs text-[var(--text-secondary)] mb-1">
                  {post.date} · {post.reading_time} {t.blog.minRead}
                </div>
                <Link to={`${post.url}/`} className="text-base font-semibold text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)] no-underline">
                  {post.title}
                </Link>
                {post.summary && <p className="text-xs text-[var(--text-secondary)] mt-1">{post.summary}</p>}
              </div>
            ))}
          </div>
        </main>
      </Layout>
    );
  }

  return (
    <Layout title="Blog Tags" description="Browse all blog topics and tags on khalidnaami.com.">
      <main className="max-w-[860px] mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-6">{t.blog.tagsTitle}</h1>
        <div className="flex flex-wrap gap-3">
          {allTags.map(([name, count]) => (
            <Link
              key={name}
              to={`/blog/tags/${slugify(name)}/`}
              className="px-4 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--background-secondary)] text-sm text-[var(--text-primary)] hover:border-[var(--ifm-color-primary)] no-underline"
            >
              {name} <span className="text-xs text-[var(--text-secondary)]">({count})</span>
            </Link>
          ))}
        </div>
      </main>
    </Layout>
  );
}
