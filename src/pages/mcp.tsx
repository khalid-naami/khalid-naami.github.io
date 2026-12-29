import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Globe,
  Lock,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import Layout from '@theme/Layout';
import blogPosts from '../generated/blog-data.json';
import mcpMeta from '../generated/mcp-meta.json';

type ClientId =
  | 'antigravity'
  | 'claude-desktop'
  | 'claude-code'
  | 'cursor'
  | 'vscode'
  | 'windsurf'
  | 'zed'
  | 'cline'
  | 'codex';
type TransportMode = 'http' | 'stdio';
type PlaygroundPreset = 'search' | 'query-profile' | 'query-post' | 'discover' | 'tools-list';

interface BlogPostItem {
  slug: string;
  url: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  reading_time: number;
}

const POSTS = blogPosts as BlogPostItem[];
const REMOTE_URL = mcpMeta.remoteUrl || 'https://mcp.khalidnaami.com/mcp';

const CLIENTS: { id: ClientId; label: string; configPath: string }[] = [
  { id: 'antigravity', label: 'Antigravity', configPath: '~/.gemini/config/mcp_config.json' },
  { id: 'claude-desktop', label: 'Claude Desktop', configPath: 'claude_desktop_config.json' },
  { id: 'claude-code', label: 'Claude Code', configPath: '.mcp.json / claude mcp add' },
  { id: 'cursor', label: 'Cursor', configPath: '.cursor/mcp.json' },
  { id: 'vscode', label: 'VS Code', configPath: '.vscode/mcp.json' },
  { id: 'windsurf', label: 'Windsurf', configPath: '~/.codeium/windsurf/mcp_config.json' },
  { id: 'zed', label: 'Zed', configPath: '~/.config/zed/settings.json' },
  { id: 'cline', label: 'Cline', configPath: 'cline_mcp_settings.json' },
  { id: 'codex', label: 'Codex CLI', configPath: '~/.codex/config.toml' },
];

const SECURITY_LAYERS = [
  {
    code: 'L1',
    title: 'Isolated Sandbox & 0-Secret Surface',
    desc: 'Remote HTTP exposes strictly declarative khalidnaami_search + khalidnaami_query (zero eval on Cloudflare Workers), while local stdio khalidnaami_execute runs inside an isolated node:vm context with Object.create(null) prototype isolation—zero access to process, require, Buffer, fetch, or environment secrets.',
  },
  {
    code: 'L2',
    title: 'Per-Call Random UUID Data Boundaries',
    desc: 'Every tool and resource response is wrapped in a cryptographically random <untrusted-data-UUID> instruction sandwich to neutralize indirect prompt injection.',
  },
  {
    code: 'L3',
    title: 'Strict Read-Only & Dual-Era Protocol',
    desc: 'Every tool declares readOnlyHint: true and destructiveHint: false. Speaks both 2025-03-26 initialize and 2026-07-28 stateless server/discover.',
  },
  {
    code: 'L4',
    title: 'FilteredStdio & Origin/SSRF Guards',
    desc: 'Pure newline-delimited JSON-RPC stdout framing (zero console.log corruption), 4 MiB HTTP cap, strict Origin checks, and allowlisted https://khalidnaami.com/mcp/data/* fetches.',
  },
];

function buildClientConfig(client: ClientId, transport: TransportMode): string {
  if (client === 'codex') {
    if (transport === 'http') {
      return `[mcp_servers.khalidnaami]\nurl = "${REMOTE_URL}"`;
    }
    return `[mcp_servers.khalidnaami]\ncommand = "node"\nargs = ["khalidnaami-mcp.mjs"]`;
  }

  if (client === 'vscode') {
    if (transport === 'http') {
      return JSON.stringify(
        { servers: { khalidnaami: { type: 'http', url: REMOTE_URL } } },
        null,
        2,
      );
    }
    return JSON.stringify(
      { servers: { khalidnaami: { type: 'stdio', command: 'node', args: ['khalidnaami-mcp.mjs'] } } },
      null,
      2,
    );
  }

  if (client === 'zed') {
    if (transport === 'http') {
      return JSON.stringify({ context_servers: { khalidnaami: { url: REMOTE_URL } } }, null, 2);
    }
    return JSON.stringify(
      { context_servers: { khalidnaami: { command: { path: 'node', args: ['khalidnaami-mcp.mjs'] } } } },
      null,
      2,
    );
  }

  if (client === 'claude-code' && transport === 'http') {
    return `claude mcp add --transport http khalidnaami ${REMOTE_URL}`;
  }

  if (client === 'antigravity' && transport === 'http') {
    return JSON.stringify({ mcpServers: { khalidnaami: { url: REMOTE_URL } } }, null, 2);
  }

  const entry =
    transport === 'http'
      ? { type: 'http', url: REMOTE_URL }
      : { command: 'node', args: ['khalidnaami-mcp.mjs'] };

  return JSON.stringify({ mcpServers: { khalidnaami: entry } }, null, 2);
}

export default function McpPage() {
  const [client, setClient] = useState<ClientId>('antigravity');
  const [transport, setTransport] = useState<TransportMode>('http');
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [preset, setPreset] = useState<PlaygroundPreset>('search');
  const [customQuery, setCustomQuery] = useState('polars');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveResponse, setLiveResponse] = useState<string | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  const configSnippet = useMemo(() => buildClientConfig(client, transport), [client, transport]);
  const activeClientMeta = CLIENTS.find((c) => c.id === client) ?? CLIENTS[0];

  const playgroundOutput = useMemo(() => {
    const q = customQuery.trim().toLowerCase() || 'polars';

    if (preset === 'discover') {
      return {
        request: { jsonrpc: '2.0', id: 1, method: 'server/discover', params: {} },
        response: {
          jsonrpc: '2.0',
          id: 1,
          result: {
            protocolVersion: '2026-07-28',
            serverInfo: { name: 'khalidnaami-mcp-remote', version: mcpMeta.version },
            readOnly: true,
            capabilities: {
              tools: ['khalidnaami_search', 'khalidnaami_query'],
              resources: [
                'khalidnaami://profile',
                'khalidnaami://blog',
                'khalidnaami://books',
                'khalidnaami://resume',
              ],
              prompts: ['khalidnaami_bio_brief', 'search_quant_research', 'recommend_books'],
            },
            cacheHints: { ttlMs: 600000, cacheScope: 'public' },
          },
        },
      };
    }

    if (preset === 'tools-list') {
      return {
        request: { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
        response: {
          jsonrpc: '2.0',
          id: 2,
          result: {
            tools: [
              {
                name: 'khalidnaami_search',
                description:
                  'Fuzzy search across khalidnaami.com: quantitative finance & AI blog posts, 200+ books, resume, projects, and pages.',
                annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
              },
              {
                name: 'khalidnaami_query',
                description:
                  'Structured single-round-trip dataset query across khalidnaami.com (profile, kronvex, projects, timeline, blog, post, books_read, books_to_read, experience, education, articles, pages) with filter, slug, and field projection.',
                annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
              },
            ],
          },
        },
      };
    }

    if (preset === 'query-profile') {
      return {
        request: {
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: {
            name: 'khalidnaami_query',
            arguments: { dataset: 'profile' },
          },
        },
        response: {
          jsonrpc: '2.0',
          id: 3,
          result: {
            structuredContent: {
              dataset: 'profile',
              data: {
                name: 'Khalid Naami',
                role: 'Founder & CEO of KRONVEX',
                location: 'Rabat, Morocco (originally from Laayoune)',
                philosophy: 'He who owns the data, owns the market.',
                flagshipProduct: 'Dashboard Options v3 (dashboardoptions.com)',
                counts: {
                  posts: mcpMeta.counts.posts,
                  booksAlreadyRead: mcpMeta.counts.booksAlreadyRead,
                  booksToRead: mcpMeta.counts.booksToRead,
                },
                links: {
                  website: 'https://khalidnaami.com',
                  kronvex: 'https://kronvex.org',
                  linkedin: 'https://www.linkedin.com/in/khalid-naami/',
                  github: 'https://github.com/khalid-naami',
                },
              },
            },
          },
        },
      };
    }

    if (preset === 'query-post') {
      const sample =
        POSTS.find((p) => p.slug === 'polars-fintech-high-performance-data-frames') || POSTS[0];
      return {
        request: {
          jsonrpc: '2.0',
          id: 4,
          method: 'tools/call',
          params: {
            name: 'khalidnaami_query',
            arguments: {
              dataset: 'post',
              slug: sample?.slug || 'polars-fintech-high-performance-data-frames',
            },
          },
        },
        response: {
          jsonrpc: '2.0',
          id: 4,
          result: {
            structuredContent: {
              dataset: 'post',
              data: {
                slug: sample?.slug,
                title: sample?.title,
                date: sample?.date,
                tags: sample?.tags,
                url: `https://khalidnaami.com${sample?.url}/`,
                markdown: '...on-demand clean markdown body fetched only for the requested slug...',
              },
            },
          },
        },
      };
    }

    const matches = POSTS.filter((p) =>
      `${p.title} ${p.summary || ''} ${(p.tags || []).join(' ')} ${p.slug}`
        .toLowerCase()
        .includes(q),
    )
      .slice(0, 5)
      .map((p) => ({
        type: 'blog',
        slug: p.slug,
        title: p.title,
        date: p.date,
        url: `https://khalidnaami.com${p.url}/`,
      }));

    return {
      request: {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: {
          name: 'khalidnaami_search',
          arguments: {
            query: q,
            category: 'blog',
            limit: 5,
            fields: ['type', 'slug', 'title', 'date', 'url'],
          },
        },
      },
      response: {
        jsonrpc: '2.0',
        id: 5,
        result: {
          structuredContent: {
            query: q,
            category: 'blog',
            totalMatches: matches.length,
            results: matches,
          },
        },
      },
    };
  }, [preset, customQuery]);

  const copyText = (text: string, which: 'config' | 'sha' | 'url') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    if (which === 'config') {
      setCopiedConfig(true);
      window.setTimeout(() => setCopiedConfig(false), 1800);
    } else if (which === 'sha') {
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 1800);
    } else {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    }
  };

  const runLiveRequest = async () => {
    setLiveLoading(true);
    setLiveError(null);
    try {
      const res = await fetch(REMOTE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playgroundOutput.request),
      });
      const json = await res.json();
      setLiveResponse(JSON.stringify(json, null, 2));
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Live request failed');
    } finally {
      setLiveLoading(false);
    }
  };

  return (
    <Layout
      title="MCP Server (Code Mode)"
      description="Official Code-Mode Model Context Protocol (MCP) server for khalidnaami.com — connect any AI agent in ~433 tokens via Streamable HTTP or zero-dependency local stdio."
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16 text-black dark:text-white">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-sky-700 dark:text-sky-400 uppercase">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              KHALIDNAAMI.COM OFFICIAL MCP SERVER · CODE MODE v{mcpMeta.version}
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-black dark:text-white m-0">
              Connect Any AI Agent to{' '}
              <span className="text-sky-700 dark:text-sky-400">khalidnaami.com</span> in ~
              {mcpMeta.approxSchemaTokens} Tokens.
            </h1>
            <p className="text-base sm:text-lg text-black dark:text-white leading-relaxed max-w-3xl m-0">
              Built with the KRONVEX <strong>Code Mode</strong> architecture: instead of loading
              dozens of bloated tool schemas into your agent&apos;s context window,{' '}
              <code>khalidnaami-mcp</code> exposes just <strong>2 read-only tools</strong> (~
              {mcpMeta.approxSchemaTokens} tokens total) with field projection and on-demand article
              fetching—cutting prompt overhead by over <strong>95%</strong>.
            </p>

            {/* Primary Endpoint Bar */}
            <div
              dir="ltr"
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-neutral-950"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-mono font-bold uppercase text-black/70 dark:text-white/70 shrink-0">
                  Streamable HTTP
                </span>
                <code className="text-xs sm:text-sm font-mono font-bold text-sky-700 dark:text-sky-400 truncate bg-transparent p-0">
                  {REMOTE_URL}
                </code>
              </div>
              <button
                type="button"
                onClick={() => copyText(REMOTE_URL, 'url')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-black text-black dark:text-white hover:border-sky-500 cursor-pointer transition shrink-0"
              >
                {copiedUrl ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedUrl ? 'Copied' : 'Copy URL'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/mcp/khalidnaami-mcp.mjs"
                download="khalidnaami-mcp.mjs"
                className="px-5 py-2.5 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold text-sm inline-flex items-center gap-2 !no-underline hover:opacity-90 transition"
              >
                <Download className="w-4 h-4" /> Download khalidnaami-mcp.mjs (0 deps)
              </a>
              <a
                href="/mcp/SKILL.md"
                download="SKILL.md"
                className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-sm font-bold text-black dark:text-white inline-flex items-center gap-2 !no-underline transition"
              >
                <BookOpen className="w-4 h-4" /> Download SKILL.md
              </a>
              <a
                href="/.well-known/mcp.json"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-sm font-bold text-black dark:text-white inline-flex items-center gap-1.5 !no-underline transition"
              >
                /.well-known/mcp.json <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://github.com/khalid-naami/khalidnaami-mcp"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-sm font-bold text-black dark:text-white inline-flex items-center gap-1.5 !no-underline transition"
              >
                GitHub Repo <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center !no-underline hover:opacity-90 transition"
                aria-label="Khalid Naami MCP on LobeHub Marketplace"
              >
                <img
                  src="https://lobehub.com/badge/mcp/khalid-naami-khalidnaami-mcp"
                  alt="MCP Badge — Khalid Naami MCP on LobeHub"
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-auto rounded-lg"
                />
              </a>
            </div>
          </div>

          {/* 4-Card Metrics Strip */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-s border-slate-300 dark:border-slate-800 pt-6 lg:pt-0 lg:ps-8">
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-sky-700 dark:text-sky-400">
                ~{mcpMeta.approxSchemaTokens}
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Code-Mode Schema Tokens
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                {mcpMeta.counts.posts} + {mcpMeta.counts.booksTotal}
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Articles &amp; Curated Books
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                0 Deps
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Pure Node.js &gt;=18 · Read-Only
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                $0 / mo
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Cloudflare Worker + Edge Data
              </div>
            </div>
          </div>
        </section>

        {/* 1-Click Client Setup Generator */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" /> 1-Click Client Setup
              </div>
              <h2 className="text-2xl font-bold text-black dark:text-white mt-1 mb-0">
                Install in Your AI Coding Agent
              </h2>
            </div>

            {/* Transport Switch */}
            <div className="inline-flex p-1 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-neutral-950 self-start">
              <button
                type="button"
                onClick={() => setTransport('http')}
                className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold border-0 cursor-pointer transition inline-flex items-center gap-1.5 ${
                  transport === 'http'
                    ? 'bg-black dark:bg-white text-white dark:text-black'
                    : 'bg-transparent text-black dark:text-white opacity-75 hover:opacity-100'
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> Remote HTTP (Zero Install)
              </button>
              <button
                type="button"
                onClick={() => setTransport('stdio')}
                className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold border-0 cursor-pointer transition inline-flex items-center gap-1.5 ${
                  transport === 'stdio'
                    ? 'bg-black dark:bg-white text-white dark:text-black'
                    : 'bg-transparent text-black dark:text-white opacity-75 hover:opacity-100'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" /> Local stdio (Node &gt;=18)
              </button>
            </div>
          </div>

          {/* Client Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {CLIENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setClient(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border cursor-pointer transition ${
                  client === c.id
                    ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                    : 'bg-transparent border-slate-300 dark:border-slate-700 text-black dark:text-white hover:border-sky-500'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div
            dir="ltr"
            className="rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-neutral-950 p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-black dark:text-white">
              <span className="font-bold truncate">{activeClientMeta.configPath}</span>
              <button
                type="button"
                onClick={() => copyText(configSnippet, 'config')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-black text-black dark:text-white hover:border-sky-500 cursor-pointer transition shrink-0"
              >
                {copiedConfig ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedConfig ? 'Copied' : 'Copy Config'}
              </button>
            </div>
            <pre className="text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed text-black dark:text-white m-0 bg-transparent p-0 border-0">
              <code className="bg-transparent p-0">{configSnippet}</code>
            </pre>
          </div>

          {/* SHA-256 Verification Strip */}
          {mcpMeta.stdioSha256 && (
            <div
              dir="ltr"
              className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-mono"
            >
              <div className="flex items-center gap-2 text-black dark:text-white overflow-x-auto">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-bold">khalidnaami-mcp.mjs SHA-256:</span>
                <span className="text-black/75 dark:text-white/75">{mcpMeta.stdioSha256}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(mcpMeta.stdioSha256 ?? '', 'sha')}
                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline bg-transparent border-0 cursor-pointer shrink-0 font-mono text-xs font-bold"
              >
                {copiedSha ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSha ? 'Copied' : 'Copy SHA-256'}
              </button>
            </div>
          )}
        </section>

        {/* Live JSON-RPC 2.0 Inspector */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> Live JSON-RPC 2.0 Inspector
              </div>
              <h2 className="text-2xl font-bold text-black dark:text-white mt-1 mb-0">
                Test Code-Mode MCP Directly in Browser
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'search', label: 'khalidnaami_search' },
                  { id: 'query-profile', label: 'khalidnaami_query(profile)' },
                  { id: 'query-post', label: 'khalidnaami_query(post)' },
                  { id: 'discover', label: 'server/discover (2026)' },
                  { id: 'tools-list', label: 'tools/list (2 tools)' },
                ] as { id: PlaygroundPreset; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPreset(p.id);
                    setLiveResponse(null);
                    setLiveError(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border cursor-pointer transition ${
                    preset === p.id
                      ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                      : 'bg-transparent border-slate-300 dark:border-slate-700 text-black dark:text-white hover:border-sky-500'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {preset === 'search' && (
              <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
                <label
                  htmlFor="mcp-search-input"
                  className="text-xs font-mono font-bold text-black dark:text-white"
                >
                  query:
                </label>
                <input
                  id="mcp-search-input"
                  type="text"
                  value={customQuery}
                  onChange={(e) => {
                    setCustomQuery(e.target.value);
                    setLiveResponse(null);
                  }}
                  placeholder="Try: polars, numba, python, macro, repo..."
                  className="flex-1 max-w-md px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-neutral-950 text-sm font-mono text-black dark:text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            )}

            <button
              type="button"
              onClick={runLiveRequest}
              disabled={liveLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-mono font-bold border-0 cursor-pointer transition"
            >
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              {liveLoading ? 'Calling mcp.khalidnaami.com...' : 'Run Live on mcp.khalidnaami.com'}
            </button>
          </div>

          {liveError && (
            <p className="text-xs font-mono text-rose-600 dark:text-rose-400 m-0">
              Live call error: {liveError}
            </p>
          )}

          <div dir="ltr" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-neutral-950 p-4 space-y-2.5">
              <div className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400 flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5" /> Request (Client → MCP Server)
              </div>
              <pre className="text-xs font-mono text-black dark:text-white overflow-x-auto max-h-80 leading-relaxed m-0 bg-transparent p-0 border-0">
                <code className="bg-transparent p-0">
                  {JSON.stringify(playgroundOutput.request, null, 2)}
                </code>
              </pre>
            </div>

            <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-neutral-950 p-4 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                {liveResponse
                  ? 'Live Response (from mcp.khalidnaami.com/mcp)'
                  : 'Response Preview (Structured JSON-RPC 2.0)'}
              </div>
              <pre className="text-xs font-mono text-black dark:text-white overflow-x-auto max-h-80 leading-relaxed m-0 bg-transparent p-0 border-0">
                <code className="bg-transparent p-0">
                  {liveResponse || JSON.stringify(playgroundOutput.response, null, 2)}
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* 4-Layer Security & Discovery Endpoints */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" /> 4-Layer Production Security
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {SECURITY_LAYERS.map((layer) => (
                <div
                  key={layer.code}
                  className="pt-4 border-t border-slate-300 dark:border-slate-800 space-y-2"
                >
                  <div className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {layer.code} // HARDENED
                  </div>
                  <h3 className="font-bold text-base text-black dark:text-white m-0">
                    {layer.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-black/85 dark:text-white/85 leading-relaxed m-0">
                    {layer.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-s border-slate-300 dark:border-slate-800 lg:ps-8 space-y-5">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              MCP &amp; Agent Discovery Endpoints
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {[
                {
                  label: 'Remote Streamable HTTP MCP',
                  href: REMOTE_URL,
                  note: 'POST /mcp · Cloudflare Workers · Read-only',
                },
                {
                  label: 'LobeHub MCP Marketplace',
                  href: 'https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp',
                  note: 'Verified listing · 1-click LobeHub install',
                },
                {
                  label: 'MCP Discovery Manifest',
                  href: '/.well-known/mcp.json',
                  note: 'Dual-transport spec + SHA-256',
                },
                {
                  label: 'Agent SKILL.md Playbook',
                  href: '/mcp/SKILL.md',
                  note: 'Tools, resources, prompts & rules',
                },
                {
                  label: 'Local Stdio Server (0 deps)',
                  href: '/mcp/khalidnaami-mcp.mjs',
                  note: 'Node.js >= 18 · Code Mode + Classic Mode',
                },
                {
                  label: 'Agent Card (A2A)',
                  href: '/.well-known/agent-card.json',
                  note: 'Agent-to-Agent profile metadata',
                },
                {
                  label: 'LLM Discovery Profile',
                  href: '/llms.txt',
                  note: 'Verified biographical & research index',
                },
              ].map((ep) => (
                <a
                  key={ep.href}
                  href={ep.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 py-3.5 !no-underline text-black dark:text-white hover:text-sky-700 dark:hover:text-sky-400 transition"
                >
                  <div>
                    <div className="text-sm font-bold text-black dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition">
                      {ep.label}
                    </div>
                    <div className="text-[11px] font-mono text-black/75 dark:text-white/75">
                      {ep.href} · {ep.note}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-black dark:text-white m-0">
              Looking for KRONVEX&apos;s Organization MCP Server?
            </h2>
            <p className="text-sm text-black/85 dark:text-white/85 m-0">
              Explore KRONVEX apps, open-source repositories, local WebGPU AI models, and Top 21
              research papers at <code>mcp.kronvex.org/mcp</code>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://kronvex.org/mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold text-sm inline-flex items-center gap-2 !no-underline hover:opacity-90 transition"
            >
              Visit KRONVEX MCP <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </a>
            <Link
              to="/cli/"
              className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 !no-underline hover:border-sky-500 transition"
            >
              <Terminal className="w-4 h-4" /> Official Terminal CLI
            </Link>
            <Link
              to="/blog/"
              className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 !no-underline hover:border-sky-500 transition"
            >
              Explore Blog Articles
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
