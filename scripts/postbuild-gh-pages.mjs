import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const SITE_URL = 'https://khalidnaami.com';

// 1. Create .nojekyll for GitHub Pages
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');

// 2. Create SPA 404.html fallback (exact KRONVEX GitHub Pages pattern)
const spa404Html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Khalid Naami — Redirecting...</title>
    <script>
      (function () {
        var l = window.location;
        l.replace(
          l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
          '/?/' +
          l.pathname.slice(1).replace(/&/g, '~and~') +
          (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
          l.hash
        );
      })();
    </script>
  </head>
  <body></body>
</html>`;
fs.writeFileSync(path.join(distDir, '404.html'), spa404Html, 'utf-8');

const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const blogPosts = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src', 'generated', 'blog-data.json'), 'utf-8')
);

const escapeHtml = (str) =>
  String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeXml = (str) =>
  String(str || '').replace(/[<>&"']/g, (m) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[m]));
const escapeCdata = (str) => String(str || '').replace(/]]>/g, ']]&gt;');

function writeRouteHtml(routePath, { title, description, canonicalUrl, ogType = 'website', extraLd = null }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
    .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/, `<meta property="og:type" content="${ogType}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${safeDesc}" />`);

  if (extraLd) {
    html = html.replace(
      /<\/head>/,
      `    <script type="application/ld+json">${JSON.stringify(extraLd)}</script>\n  </head>`
    );
  }

  const targetDir = path.join(distDir, routePath.replace(/^\/+/, ''));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
}

// 3. Static HTTP-200 entrypoints for all core pages
const STATIC_ROUTES = [
  { path: 'blog', title: 'Blog | Khalid Naami', description: 'Articles on Quantitative Finance, Financial AI, Data Engineering, and Global Macro.' },
  { path: 'blog/tags', title: 'Blog Tags | Khalid Naami', description: 'Browse blog tags on khalidnaami.com.' },
  { path: 'blog/authors', title: 'Authors | Khalid Naami', description: 'Khalid Naami, Founder of KRONVEX.' },
  { path: 'books/to-read', title: 'Books To Read | Khalid Naami', description: 'Reading list across quantitative finance, macroeconomics, and engineering.' },
  { path: 'books/already-read', title: 'Books Already Read | Khalid Naami', description: 'Books read by Khalid Naami.' },
  { path: 'media/interviews', title: 'Interviews | Khalid Naami', description: 'Interviews with Khalid Naami, Founder of KRONVEX.' },
  { path: 'media/news-mentions', title: 'News Mentions | Khalid Naami', description: 'News mentions for Khalid Naami and KRONVEX.' },
  { path: 'media/podcasts', title: 'Podcasts | Khalid Naami', description: 'Podcast appearances by Khalid Naami.' },
  { path: 'media/product-videos', title: 'Product Videos | Khalid Naami', description: 'Product walkthroughs and demos.' },
  { path: 'media/webinars', title: 'Webinars | Khalid Naami', description: 'Technical webinars and sessions.' },
  { path: 'resume/experience', title: 'Experience | Khalid Naami', description: 'Career and founding journey at KRONVEX.' },
  { path: 'resume/education', title: 'Education | Khalid Naami', description: 'Academic background in Business Administration, Macroeconomics, and Data Science.' },
  { path: 'resume/articles', title: 'Articles | Khalid Naami', description: 'Selected publications by Khalid Naami.' },
  { path: 'about', title: 'About Khalid Naami | Founder of KRONVEX', description: 'Learn about Khalid Naami, Founder of KRONVEX.' },
  { path: 'contact', title: 'Contact | Khalid Naami', description: 'Get in touch with Khalid Naami and KRONVEX.' },
  { path: 'privacy', title: 'Privacy Policy | Khalid Naami', description: 'Zero-tracking privacy policy for khalidnaami.com.' },
  { path: 'terms', title: 'Terms of Service | Khalid Naami', description: 'Terms of service for khalidnaami.com.' },
  { path: 'disclaimer', title: 'Disclaimer | Khalid Naami', description: 'Research and educational disclaimer for khalidnaami.com.' },
  { path: 'intelligence', title: 'Intelligence Graph | Khalid Naami', description: 'Interactive knowledge graph of research articles.' },
  { path: 'chat', title: 'Zoro AI Chat | Khalid Naami', description: 'Local RAG research assistant.' },
  { path: 'game', title: 'Game | Khalid Naami', description: 'Interactive browser game.' },
];

for (const r of STATIC_ROUTES) {
  writeRouteHtml(r.path, {
    title: r.title,
    description: r.description,
    canonicalUrl: `${SITE_URL}/${r.path}`,
  });
}

// 4. Static HTTP-200 entrypoints for all blog posts
for (const post of blogPosts) {
  const canonicalUrl = `${SITE_URL}${post.url}`;
  const blogLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    image: post.image ? (post.image.startsWith('http') ? post.image : `${SITE_URL}${post.image}`) : `${SITE_URL}/img/og-card-1200x630.png`,
    datePublished: post.date_modified,
    dateModified: post.date_modified,
    author: { '@type': 'Person', name: 'Khalid Naami', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'KRONVEX', url: 'https://kronvex.org' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
  };
  writeRouteHtml(post.url, {
    title: `${post.title} | Khalid Naami`,
    description: post.summary || post.title,
    canonicalUrl,
    ogType: 'article',
    extraLd: blogLd,
  });
}

// 5. Generate RSS 2.0 (blog/rss.xml & blog/universal-rss.xml)
const buildBlogDir = path.join(distDir, 'blog');
fs.mkdirSync(buildBlogDir, { recursive: true });
const lastBuildDate = new Date().toUTCString();
const rssItems = blogPosts
  .map((post) => {
    const postUrl = escapeXml(`${SITE_URL}${post.url}`);
    const pubDate = new Date(post.date_modified).toUTCString();
    const cats = (post.tags || []).map((t) => `<category><![CDATA[${escapeCdata(t)}]]></category>`).join('');
    return `
    <item>
      <title><![CDATA[${escapeCdata(post.title)}]]></title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>research@khalidnaami.com (Khalid Naami)</author>
      ${cats}
      <description><![CDATA[${escapeCdata(post.summary)}]]></description>
    </item>`;
  })
  .join('');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[Khalid Naami]]></title>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml"/>
    <link>${SITE_URL}</link>
    <description><![CDATA[Founder of KRONVEX. Quantitative Finance, Financial AI & Data Engineering.]]></description>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <language>en</language>
${rssItems}
  </channel>
</rss>`;

fs.writeFileSync(path.join(buildBlogDir, 'rss.xml'), rssXml, 'utf-8');
fs.writeFileSync(path.join(buildBlogDir, 'universal-rss.xml'), rssXml, 'utf-8');

// 6. Generate clean sitemap.xml + sitemap-index.xml (zero duplicates)
const today = new Date().toISOString().slice(0, 10);
const sitemapUrls = [
  { loc: `${SITE_URL}/`, lastmod: today },
  ...STATIC_ROUTES.filter((r) => !['blog/tags', 'blog/authors'].includes(r.path)).map((r) => ({
    loc: `${SITE_URL}/${r.path}`,
    lastmod: today,
  })),
  ...blogPosts.map((p) => ({
    loc: `${SITE_URL}${p.url}`,
    lastmod: p.date || today,
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`;
fs.writeFileSync(path.join(distDir, 'sitemap-index.xml'), sitemapIndexXml, 'utf-8');

// 7. Generate dist/blog/llms.txt
const blogLlms = `# KRONVEX & Khalid Naami\nFounder of KRONVEX (https://kronvex.org): Khalid Naami\n\n# Blog Posts\n\n${blogPosts
  .map((p) => `- [${p.title}](${SITE_URL}${p.url})`)
  .join('\n')}\n`;
fs.writeFileSync(path.join(buildBlogDir, 'llms.txt'), blogLlms, 'utf-8');

console.log(`[POSTBUILD] Generated ${STATIC_ROUTES.length} static pages, ${blogPosts.length} blog post HTML routes, RSS, and sitemap.xml.`);
