import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';
import { useI18n } from '../i18n/I18nContext';

export default function BlogAuthorsPage() {
  const { t } = useI18n();
  return (
    <Layout
      title={t.blog.authorTitle}
      description="Khalid Naami, Founder & CEO of KRONVEX — author of quantitative finance, Financial AI, and data engineering articles."
    >
      <main className="max-w-[860px] mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-6">{t.blog.authorTitle}</h1>
        <div className="p-6 rounded-xl border border-[var(--border-primary)] bg-[var(--background-secondary)] flex flex-col sm:flex-row gap-6 items-start">
          <img
            src="/img/khalid_profile.webp"
            alt="Khalid Naami"
            width={112}
            height={112}
            className="w-28 h-28 rounded-xl object-cover shrink-0"
          />
          <div>
            <h2 className="text-xl font-bold mb-1">Khalid Naami</h2>
            <p className="text-sm text-[var(--ifm-color-primary)] mb-3">
              {t.blog.founderOf}{' '}
              <a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">
                KRONVEX
              </a>
            </p>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              {t.blog.authorBio}
            </p>
            <div className="flex flex-wrap gap-4 text-xs">
              <a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">KRONVEX</a>
              <a href="https://github.com/KRONVEX" target="_blank" rel="noopener noreferrer">{t.blog.kronvexGithub}</a>
              <a href="https://github.com/khalid-naami" target="_blank" rel="noopener noreferrer">{t.blog.personalGithub}</a>
              <a href="https://x.com/khalidnaami0" target="_blank" rel="noopener noreferrer">X (@khalidnaami0)</a>
              <a href="https://www.linkedin.com/in/khalid-naami/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://www.youtube.com/@khalid-naami" target="_blank" rel="noopener noreferrer">YouTube</a>
              <a href="https://www.instagram.com/khalid.naami/" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://www.tiktok.com/@khalidnaami7" target="_blank" rel="noopener noreferrer">TikTok</a>
              <a href="https://www.facebook.com/khalid.naami" target="_blank" rel="noopener noreferrer">Facebook</a>
              <a href="https://huggingface.co/khalidnaami" target="_blank" rel="noopener noreferrer">Hugging Face</a>
              <Link to="/blog/">{t.blog.allCountArticles.replace('{count}', String(blogPosts.length))}</Link>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
