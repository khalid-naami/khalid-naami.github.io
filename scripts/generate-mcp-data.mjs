import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';

const rootDir = process.cwd();
const staticDir = path.join(rootDir, 'static');
const mcpDir = path.join(staticDir, 'mcp');
const mcpDataDir = path.join(mcpDir, 'data');
const wellKnownDir = path.join(staticDir, '.well-known');

fs.mkdirSync(mcpDataDir, { recursive: true });
fs.mkdirSync(wellKnownDir, { recursive: true });

const SITE_URL = 'https://khalidnaami.com';
const generatedAt = new Date().toISOString();

function extractConstDataArray(tsxRelPath) {
  const src = fs.readFileSync(path.join(rootDir, tsxRelPath), 'utf8');
  const match = src.match(/const\s+data(?:\s*:\s*[^=]+)?\s*=\s*(\[[\s\S]*?\n\]);/);
  if (!match) {
    throw new Error(`Could not extract const data array from ${tsxRelPath}`);
  }
  const arr = vm.runInNewContext(`(${match[1]})`, Object.create(null), { timeout: 1000 });
  if (!Array.isArray(arr)) throw new Error(`Extracted data from ${tsxRelPath} is not an array`);
  return arr;
}

function stripFrontmatter(raw) {
  const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
  return (match ? match[1] : raw)
    .replace(/<!--\s*truncate\s*-->/gi, '')
    .replace(/^import\s+.*?from\s+['"].*?['"];?\s*$/gm, '')
    .trim();
}

function stripHtmlTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Blog datasets: /mcp/data/blog.json (compact index) + /mcp/data/blog-content.json (on-demand markdown)
const blogMetaList = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'generated', 'blog-data.json'), 'utf8'));
const blogDir = path.join(rootDir, 'blog');
const blogPostsIndex = [];
const blogContentMap = {};

for (const post of blogMetaList) {
  blogPostsIndex.push({
    slug: post.slug,
    title: post.title,
    summary: post.summary || '',
    date: post.date,
    tags: post.tags || [],
    wordCount: post.word_count || 0,
    readingTimeMin: post.reading_time || 1,
    url: `${SITE_URL}${post.url}/`,
  });

  const filePath = path.join(blogDir, post.path);
  if (fs.existsSync(filePath)) {
    blogContentMap[post.slug] = stripFrontmatter(fs.readFileSync(filePath, 'utf8'));
  }
}

fs.writeFileSync(
  path.join(mcpDataDir, 'blog.json'),
  JSON.stringify(
    {
      schemaVersion: '1.0.0',
      generatedAt,
      count: blogPostsIndex.length,
      rssUrl: `${SITE_URL}/blog/rss.xml`,
      posts: blogPostsIndex,
    },
    null,
    2
  ),
  'utf8'
);

fs.writeFileSync(
  path.join(mcpDataDir, 'blog-content.json'),
  JSON.stringify(
    {
      schemaVersion: '1.0.0',
      generatedAt,
      count: Object.keys(blogContentMap).length,
      posts: blogContentMap,
    },
    null,
    2
  ),
  'utf8'
);

// 2. Books dataset: /mcp/data/books.json (parsed directly from source components)
const rawAlreadyRead = extractConstDataArray('src/components/Books/BooksAlreadyRead.tsx');
const rawToRead = extractConstDataArray('src/components/Books/BooksToRead.tsx');

const normalizeBook = (b, status) => ({
  title: String(b.title || '').trim(),
  author: String(b.author || '').trim(),
  status,
});

const booksPayload = {
  schemaVersion: '1.0.0',
  generatedAt,
  counts: {
    alreadyRead: rawAlreadyRead.length,
    toRead: rawToRead.length,
    total: rawAlreadyRead.length + rawToRead.length,
  },
  alreadyRead: rawAlreadyRead.slice().reverse().map((b) => normalizeBook(b, 'already-read')),
  toRead: rawToRead.slice().reverse().map((b) => normalizeBook(b, 'to-read')),
};

fs.writeFileSync(path.join(mcpDataDir, 'books.json'), JSON.stringify(booksPayload, null, 2), 'utf8');

// 3. Resume dataset: /mcp/data/resume.json
const rawExperience = extractConstDataArray('src/components/Resume/ResumeExperience.tsx');
const rawEducation = extractConstDataArray('src/components/Resume/ResumeEducation.tsx');
const rawArticles = extractConstDataArray('src/components/Resume/ResumeArticles.tsx');

const resumePayload = {
  schemaVersion: '1.0.0',
  generatedAt,
  experience: rawExperience.map((e) => ({
    company: String(e.company || '').trim(),
    title: String(e.title || '').trim(),
    daterange: String(e.daterange || '').trim(),
    link: e.link && e.link !== '#' ? e.link : null,
    summary: String(e.summary || '')
      .replace(/\s+/g, ' ')
      .trim(),
  })),
  education: rawEducation.map((ed) => ({
    school: String(ed.school || '').trim(),
    degree: String(ed.degree || '').trim(),
    date: String(ed.date || '').trim(),
    summary: Array.isArray(ed.summary) ? ed.summary.map((s) => String(s).trim()) : [],
  })),
  articles: rawArticles.map((a) => ({
    title: String(a.title || '').trim(),
    conference: String(a.conference || '').trim(),
    url: String(a.link || '').startsWith('http') ? a.link : `${SITE_URL}${a.link}/`,
  })),
};

fs.writeFileSync(path.join(mcpDataDir, 'resume.json'), JSON.stringify(resumePayload, null, 2), 'utf8');

// 4. Profile dataset: /mcp/data/profile.json
const pagesRaw = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'generated', 'pages-data.json'), 'utf8'));
const pagesIndex = {};
for (const [key, val] of Object.entries(pagesRaw)) {
  pagesIndex[key] = {
    id: key,
    title: val.title || key,
    description: val.description || '',
    url: `${SITE_URL}/${key}/`,
    excerpt: stripHtmlTags(val.html).slice(0, 600),
  };
}

const profilePayload = {
  schemaVersion: '1.0.0',
  generatedAt,
  identity: {
    name: 'Khalid Naami',
    role: 'Founder & CEO of KRONVEX',
    location: 'Rabat, Morocco (originally from Laayoune)',
    expertise: [
      'Quantitative Finance',
      'Options Greeks (Delta, Gamma, Vanna, Charm)',
      'Financial AI',
      'Data Engineering',
      'Global Macroeconomics',
    ],
    philosophy: 'He who owns the data, owns the market.',
    emails: {
      personal: 'research@khalidnaami.com',
      kronvex: 'research@kronvex.org',
    },
    links: {
      website: SITE_URL,
      kronvex: 'https://kronvex.org',
      github: 'https://github.com/khalid-naami',
      kronvexGithub: 'https://github.com/KRONVEX',
      x: 'https://x.com/khalidnaami0',
      linkedin: 'https://www.linkedin.com/in/khalid-naami/',
      youtube: 'https://www.youtube.com/@khalid-naami',
      instagram: 'https://www.instagram.com/khalid.naami/',
      tiktok: 'https://www.tiktok.com/@khalidnaami7',
      facebook: 'https://www.facebook.com/khalid.naami',
      huggingface: 'https://huggingface.co/khalidnaami',
    },
  },
  kronvex: {
    name: 'KRONVEX',
    founder: 'Khalid Naami',
    url: 'https://kronvex.org',
    flagshipProduct: 'Dashboard Options v3 (dashboardoptions.com — domain reserved; 32/32 modules built locally, pending cloud launch)',
    linkedin: 'https://www.linkedin.com/company/kronvex-org/',
    github: 'https://github.com/KRONVEX',
    email: 'research@kronvex.org',
    mcpEndpoint: 'https://mcp.kronvex.org/mcp',
    pillars: [
      'Cross-Platform Apps (Kronvex Pulse Desktop, Kronvex Sentinel Mobile, Kronvex AI Runner)',
      'Market Intelligence (Dashboard Options v3, Quantitative Pipelines, Volatility Surfaces, Macro Signals, Geopolitical Risk)',
      'Mission-Critical & Local-First AI (Mr. Shark Deterministic AI, WebGPU/ONNX & GGUF Models, Verified Agents, 12 Published AI Skills)',
    ],
  },
  projects: [
    {
      id: 'dashboard-options-v3',
      name: 'Dashboard Options v3',
      description: 'KRONVEX flagship 32-module institutional options & quant SaaS terminal (US & Crypto Dealer GEX, 3D GEX/IV surfaces, MENA geopolitical contagion, zero-LLM-cost Mr. Shark AI, Code-Mode MCP -98.6% tokens, 6 languages with Arabic RTL). Built 32/32 complete locally; pending cloud launch.',
      technologies: ['Rust 1.90', 'Go 1.26', 'React 19', 'TypeScript', 'TimescaleDB'],
      url: 'https://kronvex.org/work',
    },
    {
      id: 'seasonality-data',
      name: 'Seasonality-data',
      description: 'Analyzes market seasonality and historical price data for predictive insights.',
      technologies: ['Python', 'Streamlit', 'Pandas'],
      url: 'https://seasonality-data.streamlit.app/',
    },
    {
      id: 'black-scholes-option',
      name: 'Black-Scholes-Option',
      description: 'Educational and practical implementation explaining the options Greeks.',
      technologies: ['Python', 'Quantitative Finance'],
      url: 'https://github.com/khalid-naami/black-scholes-option',
    },
    {
      id: 'financial-dashboard',
      name: 'Financial-Dashboard',
      description: 'Consolidated ecosystem of web applications for investment management.',
      technologies: ['JavaScript', 'Python', 'React'],
      url: 'https://github.com/khalid-naami/Financial-Dashboard',
    },
    {
      id: 'zoro-ai',
      name: 'Zoro AI',
      description: 'Local RAG AI assistant integrated on khalidnaami.com answering questions from published articles.',
      technologies: ['LLMs', 'TypeScript', 'React'],
      url: `${SITE_URL}/chat/`,
    },
  ],
  timeline: [
    { year: 2022, milestone: 'Recognized the transformative potential of AI in fintech and quantitative markets.' },
    { year: 2023, milestone: 'Completed studies in Business Administration and Global Macroeconomics; built Seasonality-data.' },
    { year: 2024, milestone: 'Pursuing remote specializations in Advanced Software Technology (USA) & Big Data Science (Canada); released black-scholes-option.' },
    { year: 2025, milestone: 'Shipped Financial-Dashboard and quantitative data engineering platforms.' },
    { year: 2026, milestone: 'Founded KRONVEX (https://kronvex.org) as parent company and built flagship Dashboard Options v3 (32/32 Rust & Go modules locally, pending cloud launch).' },
  ],
  pages: pagesIndex,
};

fs.writeFileSync(path.join(mcpDataDir, 'profile.json'), JSON.stringify(profilePayload, null, 2), 'utf8');

// 5. Compute SHA-256 of static/mcp/khalidnaami-mcp.mjs and write /.well-known/mcp.json
const stdioPath = path.join(mcpDir, 'khalidnaami-mcp.mjs');
let stdioSha256 = null;
let stdioBytes = 0;
if (fs.existsSync(stdioPath)) {
  const buf = fs.readFileSync(stdioPath);
  stdioSha256 = crypto.createHash('sha256').update(buf).digest('hex');
  stdioBytes = buf.length;
}

const mcpManifest = {
  schemaVersion: '2026-07-28',
  name: 'khalidnaami-mcp',
  displayName: 'Khalid Naami Official MCP Server',
  version: '1.0.0',
  architecture: 'Code Mode (2-tool ~433-token surface + Classic escape hatch)',
  description:
    'Official read-only Model Context Protocol server for khalidnaami.com — query quantitative finance & AI blog articles, 200+ curated books, resume, projects, and KRONVEX profile with minimal token usage.',
  provider: {
    person: 'Khalid Naami',
    role: 'Founder & CEO of KRONVEX',
    url: SITE_URL,
    documentationUrl: `${SITE_URL}/mcp/`,
    organizationUrl: 'https://kronvex.org',
    skillUrl: `${SITE_URL}/mcp/SKILL.md`,
    contact: 'research@khalidnaami.com',
  },
  transports: {
    streamableHttp: {
      url: 'https://mcp.khalidnaami.com/mcp',
      protocolVersions: ['2026-07-28', '2025-03-26'],
      stateless: true,
      authentication: 'none (public read-only)',
    },
    stdio: {
      downloadUrl: `${SITE_URL}/mcp/khalidnaami-mcp.mjs`,
      runtime: 'node >= 18 (0 dependencies)',
      sha256: stdioSha256,
      bytes: stdioBytes,
      command: 'node',
      args: ['khalidnaami-mcp.mjs'],
      classicArgs: ['khalidnaami-mcp.mjs', '--mode', 'classic'],
    },
  },
  tools: {
    codeModeRemote: ['khalidnaami_search', 'khalidnaami_query'],
    codeModeStdio: ['khalidnaami_search', 'khalidnaami_execute'],
    classicMode: [
      'khalidnaami_get_profile',
      'khalidnaami_list_blog',
      'khalidnaami_get_post',
      'khalidnaami_list_books',
      'khalidnaami_get_resume',
      'khalidnaami_search_all',
    ],
  },
  resources: [
    'khalidnaami://profile',
    'khalidnaami://blog',
    'khalidnaami://books',
    'khalidnaami://resume',
  ],
  prompts: [
    'khalidnaami_bio_brief',
    'search_quant_research',
    'recommend_books',
  ],
  security: {
    readOnlyByDefault: true,
    sandbox: 'isolated node:vm (no process/require/env/fetch)',
    untrustedDataBoundaries: 'per-call random UUID instruction sandwich',
    stdoutFraming: 'FilteredStdio (zero console.log corruption)',
    ssrfPolicy: 'strictly restricted to https://khalidnaami.com/mcp/data/*',
  },
};

fs.writeFileSync(path.join(wellKnownDir, 'mcp.json'), JSON.stringify(mcpManifest, null, 2), 'utf8');

// 5b. Compute SHA-256 of static/cli/khalidnaami.mjs
const cliPath = path.join(staticDir, 'cli', 'khalidnaami.mjs');
let cliSha256 = null;
let cliBytes = 0;
if (fs.existsSync(cliPath)) {
  const buf = fs.readFileSync(cliPath);
  cliSha256 = crypto.createHash('sha256').update(buf).digest('hex');
  cliBytes = buf.length;
}

// 6. Lightweight build-time metadata for src/pages/mcp.tsx & src/pages/cli.tsx (< 1 KB)
const mcpMetaPayload = {
  version: '1.0.0',
  cliVersion: '2.1.0',
  cliCapabilities: 22,
  cliSha256,
  cliBytes,
  generatedAt,
  remoteUrl: 'https://mcp.khalidnaami.com/mcp',
  stdioSha256,
  stdioBytes,
  approxSchemaTokens: 433,
  counts: {
    posts: blogPostsIndex.length,
    booksAlreadyRead: booksPayload.counts.alreadyRead,
    booksToRead: booksPayload.counts.toRead,
    booksTotal: booksPayload.counts.total,
    experience: resumePayload.experience.length,
    education: resumePayload.education.length,
    articles: resumePayload.articles.length,
    projects: profilePayload.projects.length,
  },
};
fs.writeFileSync(
  path.join(rootDir, 'src', 'generated', 'mcp-meta.json'),
  JSON.stringify(mcpMetaPayload, null, 2),
  'utf8'
);

console.log(
  `[MCP] Generated static/mcp/data/*.json (${blogPostsIndex.length} posts, ${booksPayload.counts.total} books, ${resumePayload.experience.length} roles) & .well-known/mcp.json (sha256: ${stdioSha256 ? stdioSha256.slice(0, 12) + '...' : 'n/a'}).`
);
