import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const SITE_URL = 'https://khalidnaami.com';

// 1. Create .nojekyll for GitHub Pages
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');

// 2. Create clean, zero-redirect static 404.html so removed/non-existent URLs return a true HTTP 404
// (never JS-redirecting crawlers to `/` or `/blog/`, preventing false redirect/duplicate alerts in GSC).
const static404Html = `<!doctype html>
<html lang="en" data-theme="dark" class="dark">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="content-language" content="en" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="description" content="404 — Page not found on khalidnaami.com." />
    <title>404 — Page Not Found | Khalid Naami</title>
    <link rel="icon" type="image/png" href="/favicon.png" />
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;color:#f8fafc;font-family:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace;padding:24px;text-align:center}
      main{max-width:560px}
      h1{font-size:3rem;margin:0 0 12px;letter-spacing:-0.03em}
      p{color:#cbd5e1;line-height:1.6;margin:0 0 28px}
      .actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
      a{display:inline-block;padding:10px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px}
      .primary{background:#10b981;color:#020617}
      .secondary{border:1px solid #334155;color:#f8fafc}
    </style>
  </head>
  <body>
    <main>
      <h1>404</h1>
      <p>This page has been removed or does not exist on khalidnaami.com.</p>
      <div class="actions">
        <a class="primary" href="/">Return Home</a>
        <a class="secondary" href="/blog/">Explore Blog</a>
      </div>
    </main>
  </body>
</html>`;
fs.writeFileSync(path.join(distDir, '404.html'), static404Html, 'utf-8');

const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const blogPosts = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src', 'generated', 'blog-data.json'), 'utf-8')
);
const readJsonSafe = (relPath, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), 'utf-8'));
  } catch {
    return fallback;
  }
};
const booksData = readJsonSafe('static/mcp/data/books.json', { alreadyRead: [], toRead: [], counts: { alreadyRead: 0, toRead: 0, total: 0 } });
const resumeData = readJsonSafe('static/mcp/data/resume.json', { experience: [], education: [], articles: [] });
const profileData = readJsonSafe('static/mcp/data/profile.json', { identity: {}, kronvex: {}, projects: [], timeline: [] });
const mcpManifestData = readJsonSafe('static/.well-known/mcp.json', { tools: {}, resources: [], prompts: [] });

const escapeHtml = (str) =>
  String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeXml = (str) =>
  String(str || '').replace(/[<>&"']/g, (m) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[m]));
const escapeCdata = (str) => String(str || '').replace(/]]>/g, ']]&gt;');

function writeRouteHtml(routePath, { title, description, canonicalUrl, ogType = 'website', extraLd = null, h1 = null, body = null, preloadImage = null, noindex = false }) {
  const safeTitle = escapeHtml(title);
  const trimDesc = (d) => { d = String(d || '').replace(/\s+/g, ' ').trim(); return d.length > 135 ? d.slice(0, 132).replace(/\s+\S*$/, '') + '...' : d; };
  const safeDesc = escapeHtml(trimDesc(description));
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

  const pageH1 = escapeHtml(h1 || title.replace(/\s*\|.*$/, ''));
  const pageBody = body || `<p>${safeDesc}</p>`;
  html = html.replace(/<article>[\s\S]*?<\/article>/, () => `<article><h1>${pageH1}</h1>${pageBody}</article>`);

  if (noindex) {
    html = html.replace(/<\/head>/, '    <meta name="robots" content="noindex, follow" />\n  </head>');
  }

  if (preloadImage) {
    html = html.replace(/<\/head>/, `    <link rel="preload" as="image" href="${preloadImage}" fetchpriority="high" />\n  </head>`);
  }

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
  { path: 'blog/authors', title: 'Authors | Khalid Naami', description: 'Khalid Naami, Founder & CEO of KRONVEX.' },
  { path: 'books/to-read', title: 'Books To Read | Khalid Naami', description: 'Reading list across quantitative finance, macroeconomics, and engineering.' },
  { path: 'books/already-read', title: 'Books Already Read | Khalid Naami', description: 'Books read by Khalid Naami, Founder & CEO of KRONVEX: business, technology, investing, and strategy titles.' },
  { path: 'media/interviews', title: 'Interviews | Khalid Naami', description: 'Interviews with Khalid Naami, Founder & CEO of KRONVEX, on quantitative finance, financial AI, and building products.' },
  { path: 'media/news-mentions', title: 'News Mentions | Khalid Naami', description: 'News coverage and press mentions of Khalid Naami and KRONVEX, collected in one place.' },
  { path: 'media/podcasts', title: 'Podcasts | Khalid Naami', description: 'Podcast appearances by Khalid Naami, Founder & CEO of KRONVEX, on finance, AI, and engineering.' },
  { path: 'media/product-videos', title: 'Product Videos | Khalid Naami', description: 'Product walkthroughs and demo videos from KRONVEX, covering apps, market intelligence, and AI tooling.' },
  { path: 'media/webinars', title: 'Webinars | Khalid Naami', description: 'Technical webinars and live sessions by Khalid Naami on quantitative finance and data engineering.' },
  { path: 'resume/experience', title: 'Experience | Khalid Naami', description: 'Career and founding journey of Khalid Naami at KRONVEX, from analyst to systems architect and founder.' },
  { path: 'resume/education', title: 'Education | Khalid Naami', description: 'Academic background in Business Administration, Macroeconomics, and Data Science.' },
  { path: 'resume/articles', title: 'Articles | Khalid Naami', description: 'Selected publications and research articles by Khalid Naami on finance, macroeconomics, and AI.' },
  { path: 'about', title: 'About Khalid Naami | Founder & CEO of KRONVEX', description: 'Learn about Khalid Naami, Founder & CEO of KRONVEX: background, mission, and the work behind the research.' },
  { path: 'contact', title: 'Contact | Khalid Naami', description: 'Get in touch with Khalid Naami and KRONVEX for research, collaboration, and press inquiries.' },
  { path: 'privacy', title: 'Privacy Policy — GDPR & Data Safety | Khalid Naami', description: 'Privacy Policy for khalidnaami.com covering GDPR, LGPD, COPPA compliance, local-first Zoro AI privacy, and cookie preferences.' },
  { path: 'terms', title: 'Terms of Service | Khalid Naami', description: 'Terms of service for khalidnaami.com, covering content use, intellectual property, and liability.' },
  { path: 'disclaimer', title: 'Disclaimer | Khalid Naami', description: 'Research and educational disclaimer for khalidnaami.com.' },
  { path: 'intelligence', title: 'Intelligence Graph | Khalid Naami', description: 'Interactive D3.js knowledge graph connecting the research articles published on khalidnaami.com.' },
  { path: 'chat', title: 'Zoro AI Chat | Khalid Naami', description: 'Zoro AI Chat: a local RAG research assistant that answers questions from the articles on this site.' },
  { path: 'game', title: 'Game | Khalid Naami', description: 'An interactive browser game built by Khalid Naami, playable directly on khalidnaami.com.' },
  { path: 'mcp', title: 'MCP Server (Code Mode) | Khalid Naami', description: 'Connect any AI agent to khalidnaami.com in ~433 tokens via Streamable HTTP or zero-dependency local stdio.' },
  { path: 'cli', title: 'Official Terminal CLI (khalidnaami) | Khalid Naami', description: 'Zero-dependency Node.js CLI native to khalidnaami.com: Zoro AI, Intelligence Graph, Mewtwo arcade, 26 articles, 200 books, live MCP & Quant Greeks.' },
];

const withSlash = (u) => (u === '/' ? '/' : `${String(u).replace(/\/+$/, '')}/`);
const postLinks = (list) => '<ul>' + list.map((p) => `<li><a href="${withSlash(p.url)}">${escapeHtml(p.title)}</a></li>`).join('') + '</ul>';
const pagesData = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'generated', 'pages-data.json'), 'utf-8'));
const cleanPostHtml = (html) => {
  let imgIndex = 0;
  return String(html || '')
    .replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i, '')
    .replace(/<h1(\s[^>]*)?>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>')
    .replace(/<a\s([^>]*?)target="_blank"(?![^>]*\brel=)([^>]*)>/gi, '<a $1target="_blank" rel="noopener noreferrer"$2>')
    .replace(/<img\s(?![^>]*\bwidth=)([^>]*?)>/gi, (m, rest) => {
      imgIndex += 1;
      return imgIndex === 1
        ? '<img width="800" height="450" fetchpriority="high" ' + rest + '>'
        : '<img width="800" height="450" loading="lazy" decoding="async" ' + rest + '>';
    });
};
const stripH1 = (html) => String(html || '').replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, '');
const EXPLORE = [
  ['/blog/', 'Blog'], ['/books/to-read/', 'Books to read'], ['/books/already-read/', 'Books already read'],
  ['/media/interviews/', 'Interviews'], ['/media/news-mentions/', 'News mentions'], ['/media/podcasts/', 'Podcasts'],
  ['/media/product-videos/', 'Product videos'], ['/media/webinars/', 'Webinars'],
  ['/resume/experience/', 'Experience'], ['/resume/education/', 'Education'], ['/resume/articles/', 'Articles'],
  ['/about/', 'About'], ['/contact/', 'Contact'], ['/intelligence/', 'Intelligence graph'], ['/chat/', 'Zoro AI chat'],
  ['/game/', 'Game'], ['/mcp/', 'MCP Server (Code Mode)'], ['/cli/', 'Official Terminal CLI'], ['/blog/tags/', 'Blog tags'], ['/blog/authors/', 'Blog authors'],
  ['/privacy/', 'Privacy'], ['/terms/', 'Terms'], ['/disclaimer/', 'Disclaimer'],
];
const exploreHtml =
  '<nav aria-label="Explore khalidnaami.com"><h2>Explore khalidnaami.com</h2>' +
  '<p>Khalid Naami is the Founder & CEO of KRONVEX. This personal site collects research and analysis on quantitative finance, global macroeconomics, and AI and data engineering, together with a reading list, media appearances, a resume, and a local AI research assistant.</p><ul>' +
  EXPLORE.map(([h, t]) => '<li><a href="' + h + '">' + t + '</a></li>').join('') + '</ul></nav>';
const tagSlug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const tagMap = new Map();
for (const p of blogPosts) for (const t of p.tags || []) { const s = tagSlug(t); if (!tagMap.has(s)) tagMap.set(s, { name: t, posts: [] }); tagMap.get(s).posts.push(p); }
const renderBooksList = (list, intro) =>
  `<p>${escapeHtml(intro)}</p><ul>` +
  list.map((b) => `<li><strong>${escapeHtml(b.title)}</strong> — ${escapeHtml(b.author)}</li>`).join('') +
  '</ul>';

const STATIC_BODY = {
  'blog/tags': () =>
    '<p>Browse articles by topic across quantitative finance, global macroeconomics, credit markets, Python, and AI engineering.</p><ul>' +
    [...tagMap.entries()]
      .sort((a, b) => b[1].posts.length - a[1].posts.length)
      .map(([s, v]) => `<li><a href="/blog/tags/${s}/">${escapeHtml(v.name)}</a> (${v.posts.length})</li>`)
      .join('') +
    '</ul>',
  'blog/authors': () =>
    `<p><strong>${escapeHtml(profileData.identity?.name || 'Khalid Naami')}</strong> — ${escapeHtml(profileData.identity?.role || 'Founder & CEO of KRONVEX')}. Based in ${escapeHtml(profileData.identity?.location || 'Rabat, Morocco')}.</p>` +
    `<p>Author of ${blogPosts.length} technical research articles covering ${(profileData.identity?.expertise || ['Quantitative Finance', 'Options Greeks', 'Financial AI', 'Data Engineering', 'Global Macroeconomics']).map(escapeHtml).join(', ')}.</p>` +
    `<h2>Recent Articles by Khalid Naami</h2>${postLinks(blogPosts.slice(0, 10))}`,
  blog: () =>
    `<p>Published research archive (${blogPosts.length} articles) on quantitative finance, options Greeks, Python/Rust/Go engineering, credit markets, and global macroeconomics.</p>${postLinks(blogPosts)}`,
  'books/already-read': () =>
    renderBooksList(
      booksData.alreadyRead || [],
      `Complete reading archive of ${(booksData.alreadyRead || []).length} books already read by Khalid Naami across quantitative finance, risk management, economics, systems engineering, and strategy.`
    ),
  'books/to-read': () =>
    renderBooksList(
      booksData.toRead || [],
      `Curated reading wishlist of ${(booksData.toRead || []).length} books to read across derivatives, macroeconomics, artificial intelligence, distributed systems, and business strategy.`
    ),
  'resume/experience': () =>
    '<p>Engineering, quantitative research, and founding leadership history of Khalid Naami.</p>' +
    (resumeData.experience || [])
      .map(
        (e) =>
          `<section><h2>${escapeHtml(e.title)} — ${escapeHtml(e.company)} (${escapeHtml(e.daterange)})</h2><p>${escapeHtml(e.summary)}</p></section>`
      )
      .join(''),
  'resume/education': () =>
    '<p>Academic formation in Business Administration, Global Macroeconomics, Advanced Software Technology, and Big Data Science.</p>' +
    (resumeData.education || [])
      .map(
        (ed) =>
          `<section><h2>${escapeHtml(ed.degree)} — ${escapeHtml(ed.school)} (${escapeHtml(ed.date)})</h2><ul>${(ed.summary || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul></section>`
      )
      .join(''),
  'resume/articles': () =>
    '<p>Selected technical research publications and engineering guides by Khalid Naami.</p><ul>' +
    (resumeData.articles || [])
      .map(
        (a) =>
          `<li><a href="${escapeHtml(a.url)}">${escapeHtml(a.title)}</a> (${escapeHtml(a.conference)})</li>`
      )
      .join('') +
    '</ul>',
  mcp: () =>
    `<p>Official read-only Code-Mode Model Context Protocol (MCP) server for khalidnaami.com (~433 schema tokens across 2 tools, 4-layer security, 0 dependencies).</p>` +
    `<h2>Remote Streamable HTTP Endpoint</h2><p><code>https://mcp.khalidnaami.com/mcp</code> — supports JSON-RPC 2.0 (2025-03-26 &amp; 2026-07-28 server/discover) with zero authentication required.</p>` +
    `<h2>Code-Mode Tools</h2><ul>${(mcpManifestData.tools?.codeModeRemote || ['khalidnaami_search', 'khalidnaami_query']).map((t) => `<li><code>${escapeHtml(t)}</code></li>`).join('')}</ul>` +
    `<h2>MCP Resources</h2><ul>${(mcpManifestData.resources || []).map((r) => `<li><code>${escapeHtml(r)}</code></li>`).join('')}</ul>` +
    `<h2>Prompts &amp; Distribution</h2><ul><li>Prompts: ${(mcpManifestData.prompts || []).map((p) => `<code>${escapeHtml(p)}</code>`).join(', ')}</li><li>Discovery Manifest: <a href="/.well-known/mcp.json">/.well-known/mcp.json</a></li><li>LobeHub Marketplace: <a href="https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp">khalid-naami-khalidnaami-mcp</a></li><li>GitHub Repository: <a href="https://github.com/khalid-naami/khalidnaami-mcp">khalid-naami/khalidnaami-mcp</a></li></ul>`,
  cli: () =>
    `<p>Official zero-dependency Node.js Terminal CLI (<code>khalidnaami</code> / <code>kn</code> v2.1.0) engineered exclusively for khalidnaami.com with 22 native capabilities, TrueColor ReplSkin, 4 themes, and deterministic <code>--json</code> / <code>--output-format stream-json</code> agent modes.</p>` +
    `<h2>1-Command Installation (Node.js &gt;= 18)</h2><ul><li>Windows (PowerShell): <code>irm https://khalidnaami.com/cli/install.ps1 | iex</code></li><li>macOS / Linux: <code>curl -fsSL https://khalidnaami.com/cli/install.sh | sh</code></li><li>GitHub Repository: <a href="https://github.com/khalid-naami/khalidnaami-cli">khalid-naami/khalidnaami-cli</a></li></ul>` +
    `<h2>Core Capabilities</h2><ul><li>Live Code-Mode MCP archive access: <code>profile</code>, <code>blog</code> (${blogPosts.length} articles), <code>books</code> (${booksData.counts?.total || 200} books), <code>resume</code>, <code>projects</code> (including Dashboard Options v3), <code>timeline</code></li><li>AI &amp; Interactive Lab: <code>zoro</code> (AI RAG citations), <code>graph</code> (Intelligence Knowledge Graph), <code>game</code> (Mewtwo Pokéball Collector alternate-screen arcade)</li><li>Offline Quantitative Engine: <code>greeks</code> (Black-Scholes-Merton + Vanna/Charm), <code>kelly</code> (Kelly Criterion sizing), <code>sharpe</code> (Sharpe, Sortino, Max Drawdown, CAGR)</li><li>MCP Config Generator for 8 coding agents (Antigravity, Claude Desktop, Claude Code, Cursor, VS Code, Windsurf, Zed, Codex)</li></ul>`,
  intelligence: () =>
    `<p>Interactive D3.js Intelligence Knowledge Graph visualizing semantic relationships and topic co-occurrences across all ${blogPosts.length} quantitative finance, global macroeconomics, and AI engineering articles on khalidnaami.com.</p>` +
    `<h2>Top Research Topic Clusters</h2><ul>` +
    [...tagMap.entries()]
      .sort((a, b) => b[1].posts.length - a[1].posts.length)
      .slice(0, 12)
      .map(([s, v]) => `<li><a href="/blog/tags/${s}/">${escapeHtml(v.name)}</a> — ${v.posts.length} connected articles</li>`)
      .join('') +
    '</ul>',
  chat: () =>
    `<p>Zoro AI Chat is a privacy-first local RAG research assistant integrated directly into khalidnaami.com. All queries run locally via Ollama or browser retrieval with verified citations drawn strictly from Khalid Naami's ${blogPosts.length} published research articles.</p>` +
    `<h2>Indexed Research Topics</h2><ul>${blogPosts.slice(0, 10).map((p) => `<li><a href="${withSlash(p.url)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>`,
  game: () =>
    `<p>Play the Mewtwo Pokéball Collector interactive browser arcade built by Khalid Naami directly on khalidnaami.com — catch Pokéballs (+10) and Master Balls (+50) while dodging Shadow Orbs across escalating waves.</p>` +
    `<p>Also playable offline in your terminal in TrueColor ANSI via <code>khalidnaami game</code> (<a href="/cli/">Official Terminal CLI</a>).</p>`,
  privacy: () =>
    `<p>Privacy Policy for Khalid Naami's personal website (khalidnaami.com), covering GDPR, LGPD, and COPPA compliance.</p>` +
    `<h2>Local-First Zoro AI Privacy</h2><p>Zoro AI Chat runs on a privacy-first local architecture; conversations and queries are never collected or stored on our servers.</p>` +
    `<h2>Cookies, Analytics &amp; Rights</h2><p>Details voluntary communications, standard server logs, Google Analytics &amp; AdSense cookie opt-out options, and EU GDPR data access, rectification, erasure, and objection rights.</p>`,
  'media/interviews': () =>
    `<p>Recorded interviews and conversations with Khalid Naami, Founder &amp; CEO of KRONVEX, covering quantitative finance, options microstructure, Dashboard Options v3, local-first AI, and systems architecture. Press and interview requests: <a href="/contact/">contact Khalid Naami</a>.</p>`,
  'media/news-mentions': () =>
    `<p>Press coverage, independent news mentions, and media kit references for Khalid Naami and KRONVEX (kronvex.org). For media inquiries contact research@kronvex.org or visit the <a href="/contact/">contact page</a>.</p>`,
  'media/podcasts': () =>
    `<p>Podcast appearances and long-form audio discussions with Khalid Naami on derivatives analytics, Rust/Go financial systems, local-first AI agents, and global macroeconomics.</p>`,
  'media/product-videos': () =>
    `<p>Product walkthroughs, architecture demos, and technical showcases from Khalid Naami and KRONVEX, including Dashboard Options v3, KRONVEX AI tools, Code-Mode MCP servers, and terminal CLIs.</p>`,
  'media/webinars': () =>
    `<p>Technical webinars, engineering workshops, and live sessions hosted by Khalid Naami on quantitative modeling, high-performance Python/Rust data pipelines, and financial AI engineering.</p>`,
};
for (const r of STATIC_ROUTES) {
  writeRouteHtml(r.path, {
    body:
      (STATIC_BODY[r.path]
        ? STATIC_BODY[r.path]()
        : pagesData[r.path]
          ? stripH1(pagesData[r.path].html)
          : '<p>' + escapeHtml(r.description) + '</p>') + exploreHtml,
    title: r.title,
    description: r.description,
    canonicalUrl: `${SITE_URL}/${r.path}/`,
  });
}

// 4. Static HTTP-200 entrypoints for all blog posts
for (const post of blogPosts) {
  const canonicalUrl = `${SITE_URL}${post.url}/`;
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
    h1: post.title,
    preloadImage: (String(post.html || '').match(/<img[^>]+src="([^"]+)"/) || [])[1] || null,
    body: `${cleanPostHtml(post.html)}${exploreHtml}<h2>More articles</h2>${postLinks(blogPosts.filter((p) => p.url !== post.url).slice(0, 8))}`,
  });
}

// 4a. Static pages for every current tag (real post lists, HTTP 200)
for (const [s, v] of tagMap) {
  writeRouteHtml(`/blog/tags/${s}`, {
    noindex: true,
    title: `Articles tagged ${v.name} | Khalid Naami Blog`,
    description: `${v.posts.length} article${v.posts.length === 1 ? '' : 's'} tagged ${v.name} on Khalid Naami's blog covering finance, macro, data and AI research.`,
    canonicalUrl: `${SITE_URL}/blog/tags/${s}/`,
    h1: `${v.posts.length} article${v.posts.length === 1 ? '' : 's'} tagged “${v.name}”`,
    body: `<p><a href="/blog/tags/">All tags</a></p>${postLinks(v.posts)}${exploreHtml}`,
  });
}

// 4b. Redirect stubs (HTTP 200 + meta refresh + canonical + noindex) so removed posts and
// bare section URLs never end in a 404.
const redirectStub = (target) => {
  const dest = withSlash(target);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
    <meta http-equiv="content-language" content="en" />
    <meta name="description" content="Khalid Naami, Founder & CEO of KRONVEX: research and analysis on quantitative finance, global macro, and AI and data engineering." />
    <meta name="robots" content="noindex, follow" />
<title>Redirecting | Khalid Naami</title>
<link rel="canonical" href="${SITE_URL}${dest}" />
<meta http-equiv="refresh" content="0; url=${dest}" />
<script>window.location.replace(${JSON.stringify(dest)} + window.location.search + window.location.hash);</script>
</head><body><p>Redirecting to <a href="${dest}">${SITE_URL}${dest}</a>…</p></body></html>`;
};
const writeRedirect = (from, target) => {
  const dir = path.join(distDir, from.replace(/^\/+/, ''));
  if (fs.existsSync(path.join(dir, 'index.html'))) return;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), redirectStub(target), 'utf-8');
};

// 5. Generate RSS 2.0 (blog/rss.xml & blog/universal-rss.xml)
const buildBlogDir = path.join(distDir, 'blog');
fs.mkdirSync(buildBlogDir, { recursive: true });
const lastBuildDate = new Date().toUTCString();
const rssItems = blogPosts
  .map((post) => {
    const postUrl = escapeXml(`${SITE_URL}${withSlash(post.url)}`);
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
    <description><![CDATA[Founder & CEO of KRONVEX. Quantitative Finance, Financial AI & Data Engineering.]]></description>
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
    loc: `${SITE_URL}/${r.path}/`,
    lastmod: today,
  })),
  ...blogPosts.map((p) => ({
    loc: `${SITE_URL}${p.url}/`,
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
const blogLlms = `# KRONVEX & Khalid Naami\nFounder & CEO of KRONVEX (https://kronvex.org): Khalid Naami\n\n# Blog Posts\n\n${blogPosts
  .map((p) => `- [${p.title}](${SITE_URL}${withSlash(p.url)})`)
  .join('\n')}\n`;
fs.writeFileSync(path.join(buildBlogDir, 'llms.txt'), blogLlms, 'utf-8');

console.log(`[POSTBUILD] Generated ${STATIC_ROUTES.length} static pages, ${blogPosts.length} blog post HTML routes, RSS, and sitemap.xml.`);
