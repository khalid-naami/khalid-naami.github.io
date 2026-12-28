import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import katex from 'katex';

const rootDir = process.cwd();
const blogDir = path.join(rootDir, 'blog');
const generatedDir = path.join(rootDir, 'src', 'generated');
const staticDir = path.join(rootDir, 'static');

fs.mkdirSync(generatedDir, { recursive: true });

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const fmText = match[1];
  const body = match[2];
  const data = {};

  for (const line of fmText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();

    if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = val
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["'](.*)["']$/, '$1'))
        .filter(Boolean);
    } else {
      data[key] = val.replace(/^["'](.*)["']$/, '$1');
    }
  }
  return { data, body };
}

function renderMathAndMarkdown(md) {
  // Strip MDX truncate marker and JSX imports if any
  let cleaned = md
    .replace(/<!--\s*truncate\s*-->/gi, '')
    .replace(/^import\s+.*?from\s+['"].*?['"];?\s*$/gm, '');

  // Protect display math $$...$$
  const mathBlocks = [];
  cleaned = cleaned.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
    const idx = mathBlocks.length;
    try {
      mathBlocks.push(katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false }));
    } catch {
      mathBlocks.push(`<pre>${expr}</pre>`);
    }
    return `@@MATH_BLOCK_${idx}@@`;
  });

  // Protect inline math $...$ (avoid currency like $4 or $100)
  cleaned = cleaned.replace(/(?<!\\)\$([^\s$][^$\n]*?[^\s$])\$/g, (full, expr) => {
    if (/^\d[\d,.]*\s*(?:million|billion|trillion|k|m|b|%|-|\b)/i.test(expr)) return full;
    const idx = mathBlocks.length;
    try {
      mathBlocks.push(katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false }));
    } catch {
      mathBlocks.push(full);
    }
    return `@@MATH_BLOCK_${idx}@@`;
  });

  let html = marked.parse(cleaned, { gfm: true, breaks: false });
  mathBlocks.forEach((rendered, idx) => {
    html = html.replace(`@@MATH_BLOCK_${idx}@@`, rendered);
  });

  // Add rel="noopener noreferrer" target="_blank" to external links
  html = html.replace(
    /<a\s+href="(https?:\/\/[^"]+)"(?![^>]*target=)/gi,
    '<a href="$1" target="_blank" rel="noopener noreferrer"'
  );

  // Normalize internal page links to trailing slash (matches GitHub Pages 200 OK & canonical)
  html = html.replace(
    /<a\s+([^>]*?)href="(\/(?!\/)[^"#?]*?)([?#][^"]*)?"/gi,
    (full, pre, pathname, suffix = '') => {
      if (pathname === '/' || pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname)) return full;
      return `<a ${pre}href="${pathname}/${suffix}"`;
    }
  );

  return html;
}

function countWords(md) {
  const plain = md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_~`>\[\]()]/g, ' ');
  return plain.trim().split(/\s+/).filter(Boolean).length;
}

// 1. Parse all blog posts
const posts = [];
if (fs.existsSync(blogDir)) {
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
  for (const file of files) {
    const fullPath = path.join(blogDir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, body } = parseFrontmatter(raw);

    const dateMatch = file.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const dateStr = dateMatch ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}` : '2026-01-01';
    const dateIso = new Date(`${dateStr}T12:00:00Z`).toISOString();

    const customSlug = data.slug ? String(data.slug).replace(/^\/+/, '') : null;
    const defaultSlug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.mdx?$/, '');
    const slug = customSlug || defaultSlug;
    const url = customSlug
      ? `/blog/${customSlug}`
      : dateMatch
      ? `/blog/${dateMatch[1]}/${dateMatch[2]}/${dateMatch[3]}/${defaultSlug}`
      : `/blog/${defaultSlug}`;

    const tags = Array.isArray(data.tags) ? data.tags : [];
    const wordCount = countWords(body);
    const readingTime = Math.max(1, Math.ceil(wordCount / 220));
    const html = renderMathAndMarkdown(body);

    posts.push({
      id: url,
      url,
      slug,
      path: file,
      title: data.title || defaultSlug,
      summary: data.description || '',
      image: data.image || null,
      date: dateStr,
      date_modified: dateIso,
      tags,
      word_count: wordCount,
      reading_time: readingTime,
      html,
      content_html: raw,
    });
  }
}

posts.sort((a, b) => new Date(b.date_modified).getTime() - new Date(a.date_modified).getTime());

// Write blog-data.json (for React app — no raw markdown duplicate to keep bundle small)
const appBlogPosts = posts.map(({ content_html, ...rest }) => rest);
fs.writeFileSync(
  path.join(generatedDir, 'blog-data.json'),
  JSON.stringify(appBlogPosts, null, 2),
  'utf8'
);

// Write static/homepage-posts.json (lightweight metadata)
const homepagePosts = posts.map(({ id, url, title, summary, image, date_modified, tags, word_count }) => ({
  id,
  url,
  title,
  summary,
  image,
  date_modified,
  tags,
  word_count,
}));
fs.writeFileSync(
  path.join(staticDir, 'homepage-posts.json'),
  JSON.stringify({ items: homepagePosts }),
  'utf8'
);

// Write static/graph-data.json (used by /intelligence and /chat)
const graphPosts = posts.map(({ html, ...rest }) => rest);
fs.writeFileSync(
  path.join(staticDir, 'graph-data.json'),
  JSON.stringify({ items: graphPosts }),
  'utf8'
);

// 2. Parse standalone markdown pages (about, contact, terms, disclaimer)
const mdPages = ['about', 'contact', 'terms', 'disclaimer'];
const pagesData = {};
for (const name of mdPages) {
  const filePath = path.join(rootDir, 'src', 'pages', `${name}.md`);
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, body } = parseFrontmatter(raw);
    pagesData[name] = {
      title: data.title || name,
      description: data.description || '',
      html: renderMathAndMarkdown(body),
    };
  }
}

fs.writeFileSync(
  path.join(generatedDir, 'pages-data.json'),
  JSON.stringify(pagesData, null, 2),
  'utf8'
);

console.log(`[CONTENT] Built ${posts.length} blog posts and ${Object.keys(pagesData).length} markdown pages.`);
