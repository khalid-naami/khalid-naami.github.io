import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';

export default function BlogAuthorsPage() {
  return (
    <Layout
      title="Blog Authors"
      description="Khalid Naami, Founder of KRONVEX — author of quantitative finance, Financial AI, and data engineering articles."
    >
      <main className="max-w-[860px] mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-6">Author</h1>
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
              Founder of{' '}
              <a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">
                KRONVEX
              </a>
            </p>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Building cross-platform apps, market intelligence, and mission-critical AI at KRONVEX.
              Independent researcher in quantitative finance, options Greeks, data engineering, and global macroeconomics.
            </p>
            <div className="flex flex-wrap gap-4 text-xs">
              <a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">KRONVEX</a>
              <a href="https://github.com/KRONVEX" target="_blank" rel="noopener noreferrer">KRONVEX GitHub</a>
              <a href="https://github.com/khalid-naami" target="_blank" rel="noopener noreferrer">Personal GitHub</a>
              <a href="https://x.com/khalidnaami0" target="_blank" rel="noopener noreferrer">X (@khalidnaami0)</a>
              <Link to="/blog">All {blogPosts.length} Articles</Link>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
