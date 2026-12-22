import React from 'react';
import Layout from '@theme/Layout';
import pagesData from '../generated/pages-data.json';

type PageKey = 'about' | 'contact' | 'terms' | 'disclaimer';

export default function MarkdownPage({ pageKey }: { pageKey: PageKey }) {
  const page = (pagesData as Record<string, { title: string; description: string; html: string }>)[pageKey];

  if (!page) {
    return (
      <Layout title="Page Not Found">
        <main className="max-w-[820px] mx-auto px-4 py-12">
          <h1>Page Not Found</h1>
        </main>
      </Layout>
    );
  }

  return (
    <Layout title={page.title} description={page.description}>
      <main className="max-w-[840px] mx-auto px-4 py-10">
        <article
          className="markdown-body space-y-4 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </main>
    </Layout>
  );
}
