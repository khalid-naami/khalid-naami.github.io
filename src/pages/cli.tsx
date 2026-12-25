import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import Layout from '@theme/Layout';
import mcpMeta from '../generated/mcp-meta.json';

type InstallTab = 'windows' | 'unix' | 'direct' | 'agent';
type DemoTab =
  | 'repl'
  | 'greeks'
  | 'kelly'
  | 'blog'
  | 'books'
  | 'audit'
  | 'scan'
  | 'chess'
  | 'bench'
  | 'mcp';

const INSTALL_SNIPPETS: Record<
  InstallTab,
  { label: string; shell: string; cmd: string; note: string }
> = {
  windows: {
    label: 'Windows (PowerShell)',
    shell: 'PowerShell',
    cmd: 'irm https://khalidnaami.com/cli/install.ps1 | iex',
    note: 'Installs `khalidnaami` and `kn` into %USERPROFILE%\\.khalidnaami\\bin, updates User PATH, and prints SHA-256. Requires Node.js >= 18.',
  },
  unix: {
    label: 'macOS / Linux',
    shell: 'Bash / Zsh',
    cmd: 'curl -fsSL https://khalidnaami.com/cli/install.sh | sh',
    note: 'Installs executable `khalidnaami` and `kn` symlinks into ~/.khalidnaami/bin. Requires Node.js >= 18.',
  },
  direct: {
    label: 'Zero-Install (Node)',
    shell: 'Any OS',
    cmd: 'curl -fsSLO https://khalidnaami.com/cli/khalidnaami.mjs && node khalidnaami.mjs doctor',
    note: 'Single zero-dependency ES module (~45ms boot). Runs offline from ~/.khalidnaami/cache after first MCP sync.',
  },
  agent: {
    label: 'AI Agent Skill',
    shell: 'SKILL.md',
    cmd: 'curl -fsSLO https://khalidnaami.com/cli/SKILL.md',
    note: 'Drop into .gemini/skills/, .claude/skills/, or .cursor/rules/ so coding agents operate `khalidnaami` with deterministic --json output.',
  },
};

const TERMINAL_DEMOS: Record<DemoTab, { label: string; command: string; output: string }> = {
  repl: {
    label: 'Interactive REPL',
    command: 'khalidnaami',
    output: `   ◢██████████◣     ██░░██░ ░░░ ██░░░██░ ░████░░ ░████░░ ██░░░██░ ████░
 ◢██▀  ◢◈◣   ▀██◣   ██░██░░ ░░░ ███░░██░ ██░░██░ ██░░██░ ███░███░ ░██░░
██  ██◢◤ ██◣  ██    ████░░░ ░░░ ████░██░ ██████░ ██████░ ███████░ ░██░░
██  ███  ██◥◣ ██    ██░██░░ ░░░ ██░████░ ██░░██░ ██░░██░ ██░█░██░ ░██░░
██  ██◥◣ ██ ████    ██░░██░ ██░ ██░░███░ ██░░██░ ██░░██░ ██░░░██░ ░██░░
 ◥██▄  ◥◆◤   ▄██◤   ██░░██░ ██░ ██░░░██░ ██░░██░ ██░░██░ ██░░░██░ ████░
   ◥██████████◤     ░░░░░░░ ░░░ ░░░░░░░░ ░░░░░░░ ░░░░░░░ ░░░░░░░░ ░░░░░

  ◈ KHALID NAAMI · Founder of KRONVEX · Quantitative Finance · Systems & AI
    "He who owns the data, owns the market."

  Tips for getting started:
  1. Research:    profile, blog, books, search "polars", doctor
  2. Quant & Sec: greeks 100 105 30 25 4.5, kelly 55 1.8, audit https://khalidnaami.com, scan .
  3. AI & Arcade: chess, quiz --lang ar, 2048, chat, /help · /json · /theme

  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ● 30 Capabilities · Quant Greeks · 26 Articles · 200 Books · Live MCP · 0D │
  ╰────────────────────────────────────────────────────────────────────────────╯
  ~/projects (khalidnaami v2.0.0)  ·  mcp.khalidnaami.com/mcp (read-only)  ·  theme:quant
  ❯ `,
  },
  greeks: {
    label: 'greeks (BSM)',
    command: 'khalidnaami greeks 100 105 30 25 4.5',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Black-Scholes Options Greeks  S=100 · K=105 · T=30d · IV=25%  (offline)  │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌───────────────────┬─────────┬─────────┐
  │ METRIC            │ CALL    │ PUT     │
  ├───────────────────┼─────────┼─────────┤
  │ Theoretical Price │ 1.1785  │ 5.7909  │
  │ Delta (Δ)         │ 0.2765  │ -0.7235 │
  │ Gamma (Γ)         │ 0.0467  │ 0.0467  │
  │ Vega (ν / 1% IV)  │ 0.0959  │ 0.0959  │
  │ Theta (Θ / day)   │ -0.0432 │ -0.0303 │
  │ Rho (ρ / 1% r)    │ 0.0218  │ -0.0642 │
  │ Vanna (∂Δ/∂σ)     │ 0.8899  │ 0.8899  │
  │ Charm (∂Δ/∂t day) │ -0.0043 │ -0.0043 │
  └───────────────────┴─────────┴─────────┘`,
  },
  kelly: {
    label: 'kelly (Sizing)',
    command: 'khalidnaami kelly 55 1.8 --bankroll 10000',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Kelly Criterion Sizing  Win=55% · Payoff=1.8:1 · $10,000 (POSITIVE EDGE) │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌───────────────────────┬──────────┬────────────┬─────────────────────────────────────────┐
  │ STRATEGY              │ FRACTION │ ALLOCATION │ RISK PROFILE                            │
  ├───────────────────────┼──────────┼────────────┼─────────────────────────────────────────┤
  │ Full Kelly (1.0x)     │ 30%      │ $3,000     │ Max log-growth · high volatility        │
  │ Half Kelly (0.5x)     │ 15%      │ $1,500     │ 75% growth · 50% variance (recommended) │
  │ Quarter Kelly (0.25x) │ 7.5%     │ $750       │ Institutional drawdown protection       │
  └───────────────────────┴──────────┴────────────┴─────────────────────────────────────────┘`,
  },
  blog: {
    label: 'blog (26)',
    command: 'khalidnaami blog',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Research Blog  26 published articles  (118ms MCP)                        │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌────┬────────────┬───────────────────────┬──────────────────────────────────────────────────┐
  │ #  │ DATE       │ TAGS                  │ TITLE                                            │
  ├────┼────────────┼───────────────────────┼──────────────────────────────────────────────────┤
  │ 1  │ 2026-04-06 │ quant, data           │ Polars in Fintech: Next-Gen High-Performance…    │
  │ 2  │ 2026-03-22 │ python, numba         │ Numba & Python for High-Speed Data Analysis      │
  │ 3  │ 2026-03-08 │ macro, bonds          │ Repo Fails, Collateral Chains & Bond Yields      │
  └────┴────────────┴───────────────────────┴──────────────────────────────────────────────────┘

  ◈ Read any article: khalidnaami blog read 1  ·  RSS: https://khalidnaami.com/blog/rss.xml`,
  },
  books: {
    label: 'books (200)',
    command: 'khalidnaami books search taleb',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Curated Books Library  Search "taleb" (4 matches)                        │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌────┬─────────┬───────────────────────────────────────────┬──────────────────────┐
  │ #  │ STATUS  │ TITLE                                     │ AUTHOR               │
  ├────┼─────────┼───────────────────────────────────────────┼──────────────────────┤
  │ 1  │ READ    │ Antifragile                               │ Nassim Nicholas Taleb│
  │ 2  │ READ    │ The Black Swan                            │ Nassim Nicholas Taleb│
  │ 3  │ READ    │ Fooled by Randomness                      │ Nassim Nicholas Taleb│
  │ 4  │ TO-READ │ Dynamic Hedging                           │ Nassim Nicholas Taleb│
  └────┴─────────┴───────────────────────────────────────────┴──────────────────────┘`,
  },
  audit: {
    label: 'audit <url>',
    command: 'khalidnaami audit https://khalidnaami.com',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Live Security & SEO/GEO Audit  https://khalidnaami.com (Grade A+ · 100)  │
  ╰────────────────────────────────────────────────────────────────────────────╯

    Security Headers Score   100 / 100  (HSTS, CSP, X-Frame, Referrer, Permissions)
    SEO & GEO/AI Score       100 / 100  (Title, Canonical, JSON-LD, robots.txt, llms.txt)`,
  },
  scan: {
    label: 'scan (secrets)',
    command: 'khalidnaami scan .',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Secret Leak Scanner  Scanned 142 files  (CLEAN · 0 LEAKS)                │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ✓ Zero leaked API keys, tokens, or private keys detected.`,
  },
  chess: {
    label: 'chess (AI)',
    command: 'khalidnaami chess --move e2e4',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Neural Chess  You: e2e4 · AI: b8c6  (Alpha-Beta depth 2)                 │
  ╰────────────────────────────────────────────────────────────────────────────╯

     a  b  c  d  e  f  g  h
  8  ♜     ♝  ♛  ♚  ♝  ♞  ♜  8
  7  ♟  ♟  ♟  ♟  ♟  ♟  ♟  ♟  7
  6        ♞                 6
  4              ♙           4
  2  ♙  ♙  ♙  ♙     ♙  ♙  ♙  2
  1  ♖  ♘  ♗  ♕  ♔  ♗  ♘  ♖  1`,
  },
  bench: {
    label: 'bench (AI Tier)',
    command: 'khalidnaami bench',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Local Compute Benchmark  Readiness Tier: A (Pro Local AI)                │
  ╰────────────────────────────────────────────────────────────────────────────╯

    SHA-256 Throughput       1,693 MB/s
    CPU Prime Sieve (250k)   6.69 ms (22,044 primes)
    JSON Codec (150x)        12.49 ms
    Recommended Local LLM    7B – 14B Q4_K_M`,
  },
  mcp: {
    label: 'mcp config',
    command: 'khalidnaami mcp config antigravity',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ MCP Config Generator  Client: antigravity (http)  (mcp.khalidnaami.com)  │
  ╰────────────────────────────────────────────────────────────────────────────╯

  {
    "mcpServers": {
      "khalidnaami": {
        "type": "http",
        "url": "https://mcp.khalidnaami.com/mcp"
      }
    }
  }`,
  },
};

const COMMAND_GROUPS = [
  { cmd: 'khalidnaami / kn', mode: 'REPL', desc: 'Launch TrueColor KN Quant-Lattice interactive ReplSkin with persistent history, Tab autocomplete & /json toggle' },
  { cmd: 'khalidnaami doctor', mode: 'Edge', desc: 'Probe live latency of khalidnaami.com, mcp.khalidnaami.com/health & /.well-known/mcp.json + host CPU/RAM diagnostics' },
  { cmd: 'khalidnaami profile', mode: 'MCP', desc: 'Display verified identity, philosophy ("He who owns the data, owns the market."), KRONVEX pillars & research emails' },
  { cmd: 'khalidnaami search "<q>"', mode: 'MCP', desc: 'Live fuzzy search via Remote Code-Mode MCP across all 26 blog articles, 200 books, resume & flagship projects' },
  { cmd: 'khalidnaami blog [list|read <slug|#>]', mode: 'Research', desc: 'Browse all 26 quantitative finance, Python & macro articles or render full Markdown in ANSI inside your terminal' },
  { cmd: 'khalidnaami books [read|toread|search]', mode: 'Library', desc: 'Query and filter the curated 200-book library (94 already read + 106 to-read) with --json export' },
  { cmd: 'khalidnaami resume | experience | education', mode: 'CV', desc: 'Inspect structured career history, academic credentials, and featured publications via live MCP' },
  { cmd: 'khalidnaami projects | timeline', mode: 'Portfolio', desc: 'List flagship quant/AI projects (Seasonality-data, Black-Scholes, Financial-Dashboard, Zoro AI) & 2022–2026 timeline' },
  { cmd: 'khalidnaami mcp [discover|tools|call|config]', mode: 'MCP', desc: 'Inspect mcp.khalidnaami.com/mcp, invoke Code-Mode tools, and generate configs for 8 coding agents' },
  { cmd: 'khalidnaami greeks <S> <K> <d> <iv%> [r%]', mode: 'Quant', desc: 'Offline Black-Scholes-Merton pricing + 1st & 2nd-order Greeks (Delta, Gamma, Vega, Theta, Rho, Vanna, Charm)' },
  { cmd: 'khalidnaami kelly <win%> <ratio>', mode: 'Quant', desc: 'Full, Half & Quarter Kelly Criterion optimal position sizing + expected geometric growth rate' },
  { cmd: 'khalidnaami sharpe <r1,r2,...> [--rf]', mode: 'Quant', desc: 'Annualized Sharpe Ratio, Sortino Ratio, Volatility, Max Drawdown & CAGR portfolio risk analyzer' },
  { cmd: 'khalidnaami compound <P> <rate%> <yrs>', mode: 'Quant', desc: 'Compound wealth simulator with monthly contributions & TrueColor ANSI growth bar chart' },
  { cmd: 'khalidnaami chat [prompt]', mode: 'Local AI', desc: 'Private local AI chat via Ollama (127.0.0.1:11434) with automatic installed model detection' },
  { cmd: 'khalidnaami bench', mode: 'Local AI', desc: 'Benchmark host SHA-256 MB/s, 250k Prime Sieve & JSON speed to compute Local-AI Readiness Tier (S/A/B/C)' },
  { cmd: 'khalidnaami scan [dir]', mode: 'Security', desc: 'Recursive zero-dep repository secret & API-key leak scanner (CI/pre-push gate with redacted findings)' },
  { cmd: 'khalidnaami audit <url>', mode: 'Sec + SEO', desc: 'Live Security Headers (HSTS/CSP/XFO) + SEO/GEO/AEO (JSON-LD, robots.txt, llms.txt) score out of 100' },
  { cmd: 'khalidnaami hash <file> --verify <hex>', mode: 'Security', desc: 'Streaming SHA-256 / SHA-512 cryptographic integrity verification for binaries & scripts' },
  { cmd: 'khalidnaami tree [dir]', mode: 'Codebase', desc: 'Color-coded project topology tree with automatic extension breakdown and Lines-of-Code counter' },
  { cmd: 'khalidnaami chess [--move e2e4]', mode: 'Arcade', desc: 'Play Alpha-Beta Neural Chess on a TrueColor Unicode board (interactive TTY or --json agent mode)' },
  { cmd: 'khalidnaami quiz [--lang en|fr|ar]', mode: 'Arcade', desc: 'Trilingual Quant Finance, Python, Systems, AI & MCP quiz arena with persistent high scores' },
  { cmd: 'khalidnaami 2048', mode: 'Arcade', desc: 'Real-time TrueColor ANSI 2048 keyboard game right in your terminal with saved high scores' },
  { cmd: 'khalidnaami open [page] | completion', mode: 'System', desc: 'Launch any khalidnaami.com page in your browser or generate native PowerShell / Bash / Zsh Tab completions' },
  { cmd: 'khalidnaami crest | theme [name]', mode: 'Brand', desc: 'Render the full KN Quant-Lattice emblem or switch 4 TrueColor themes (quant, obsidian, crimson, matrix)' },
  { cmd: 'khalidnaami skill-md | cache | update', mode: 'Agent', desc: 'Export AI Agent SKILL.md, inspect/clear ~/.khalidnaami/cache, or self-update with SHA-256 verification' },
];

export default function CliPage(): React.ReactElement {
  const [installTab, setInstallTab] = useState<InstallTab>('windows');
  const [demoTab, setDemoTab] = useState<DemoTab>('repl');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);

  const activeInstall = INSTALL_SNIPPETS[installTab];
  const activeDemo = TERMINAL_DEMOS[demoTab];
  const cliVersion = (mcpMeta as { cliVersion?: string }).cliVersion ?? '2.0.0';
  const cliCapabilities = (mcpMeta as { cliCapabilities?: number }).cliCapabilities ?? 30;
  const cliSha256 = (mcpMeta as { cliSha256?: string | null }).cliSha256 ?? null;

  const copyText = (text: string, which: 'cmd' | 'sha') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    if (which === 'cmd') {
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } else {
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 1800);
    }
  };

  return (
    <Layout
      title="Official Terminal CLI (khalidnaami)"
      description="Zero-dependency Node.js Terminal CLI (khalidnaami / kn v2.0.0) with TrueColor ReplSkin, 30 capabilities, live Code-Mode MCP, offline Quant Greeks/Kelly/Sharpe engine, security/SEO auditing, and terminal games."
    >
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16 text-black dark:text-white">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-emerald-700 dark:text-emerald-400 uppercase">
              <Terminal className="w-4 h-4" aria-hidden="true" />
              OFFICIAL TERMINAL CLI · KHALIDNAAMI / KN v{cliVersion}
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-black dark:text-white m-0">
              One Terminal Interface for{' '}
              <span className="text-sky-700 dark:text-emerald-400">
                Quant Research, Systems &amp; AI Agents.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-black dark:text-white leading-relaxed max-w-3xl m-0">
              Operate <strong>khalidnaami.com</strong> and <strong>mcp.khalidnaami.com/mcp</strong>{' '}
              straight from your shell: TrueColor <code>ReplSkin</code> with Tab completion &amp; 4
              themes, deterministic <code>--json</code> and <code>--output-format stream-json</code>{' '}
              agent modes, offline <strong>Black-Scholes Greeks / Kelly / Sharpe</strong> math
              engines, security &amp; SEO/GEO auditing, secret scanning, and terminal games—all in{' '}
              <strong>0 dependencies</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/cli/khalidnaami.mjs"
                download="khalidnaami.mjs"
                className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 !no-underline transition"
              >
                <Download className="w-4 h-4" /> Download khalidnaami.mjs (0 deps)
              </a>
              <a
                href="/cli/SKILL.md"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full border border-neutral-300 dark:border-neutral-700 hover:border-sky-500 dark:hover:border-emerald-400 text-sm font-bold text-black dark:text-white inline-flex items-center gap-2 !no-underline transition"
              >
                <BookOpen className="w-4 h-4" /> Agent SKILL.md <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://github.com/khalid-naami/khalidnaami-cli"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full border border-neutral-300 dark:border-neutral-700 hover:border-sky-500 dark:hover:border-emerald-400 text-sm font-bold text-black dark:text-white inline-flex items-center gap-2 !no-underline transition"
              >
                GitHub Repo <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-s border-neutral-300 dark:border-neutral-800 pt-6 lg:pt-0 lg:ps-8">
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 dark:text-emerald-400">
                0 Deps
              </div>
              <div className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 mt-1">
                Pure Node.js &gt;=18 · ~45ms Boot
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                3 Modes
              </div>
              <div className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 mt-1">
                REPL · --json · stream-json
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                Live MCP
              </div>
              <div className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 mt-1">
                Native mcp.khalidnaami.com
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                {cliCapabilities} Tools
              </div>
              <div className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 mt-1">
                Quant · Blog · 200 Books · Games
              </div>
            </div>
          </div>
        </section>

        {/* 1-Line Installers */}
        <section className="border-t border-neutral-300 dark:border-neutral-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> 1-Command Installation
              </div>
              <h2 className="font-bold text-2xl text-black dark:text-white mt-1 mb-0">
                Install <code>khalidnaami</code> &amp; <code>kn</code> Globally
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(INSTALL_SNIPPETS) as InstallTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInstallTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border transition cursor-pointer ${
                    installTab === tab
                      ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                      : 'bg-transparent border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:border-emerald-500'
                  }`}
                >
                  {INSTALL_SNIPPETS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-y border-neutral-300 dark:border-neutral-800 py-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-700 dark:text-neutral-300">
              <span className="font-bold">{activeInstall.shell}</span>
              <button
                type="button"
                onClick={() => copyText(activeInstall.cmd, 'cmd')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-transparent border border-neutral-300 dark:border-neutral-700 hover:border-emerald-500 text-black dark:text-white transition cursor-pointer"
              >
                {copiedCmd ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedCmd ? 'Copied' : 'Copy Command'}
              </button>
            </div>
            <pre
              dir="ltr"
              className="text-xs sm:text-sm font-mono overflow-x-auto text-emerald-700 dark:text-emerald-400 font-semibold m-0 bg-transparent p-0"
            >
              <code>$ {activeInstall.cmd}</code>
            </pre>
          </div>

          <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 m-0">
            {activeInstall.note}
          </p>

          {cliSha256 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 text-xs font-mono">
              <div className="flex items-center gap-2 text-black dark:text-white overflow-x-auto">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-bold">khalidnaami.mjs SHA-256:</span>
                <span className="text-neutral-700 dark:text-neutral-300">{cliSha256}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(cliSha256, 'sha')}
                className="inline-flex items-center gap-1 bg-transparent border-0 text-sky-700 dark:text-sky-400 hover:underline shrink-0 cursor-pointer font-mono text-xs"
              >
                {copiedSha ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSha ? 'Copied' : 'Copy SHA-256'}
              </button>
            </div>
          )}
        </section>

        {/* Interactive Terminal Preview */}
        <section className="border-t border-neutral-300 dark:border-neutral-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Live Output Preview
              </div>
              <h2 className="font-bold text-2xl text-black dark:text-white mt-1 mb-0">
                TrueColor ReplSkin &amp; Agent JSON Protocols
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(TERMINAL_DEMOS) as DemoTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDemoTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition cursor-pointer ${
                    demoTab === tab
                      ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                      : 'bg-transparent border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:border-sky-500'
                  }`}
                >
                  {TERMINAL_DEMOS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div
            dir="ltr"
            className="border-y border-neutral-300 dark:border-neutral-800 py-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-200 dark:border-neutral-800 font-mono text-xs">
              <div className="inline-flex items-center gap-2 text-black dark:text-white font-semibold">
                <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>khalidnaami — {activeDemo.command}</span>
              </div>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                UTF-8 · TrueColor ANSI · 0 Deps
              </span>
            </div>
            <div className="overflow-x-auto">
              <pre className="text-xs sm:text-[13px] font-mono leading-relaxed m-0 bg-transparent p-0 text-black dark:bg-gradient-to-r dark:from-[#00D4FF] dark:via-[#22E580] dark:to-[#FFD624] dark:bg-clip-text dark:text-transparent">
                <code>{`$ ${activeDemo.command}\n\n${activeDemo.output}`}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* Complete Command Surface */}
        <section className="border-t border-neutral-300 dark:border-neutral-800 pt-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Complete Command Surface
              </div>
              <h2 className="font-bold text-2xl sm:text-3xl text-black dark:text-white mt-1 mb-0">
                {cliCapabilities} Self-Describing Terminal Capabilities
              </h2>
            </div>
            <span className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
              Global flags: <code>--json</code> · <code>--output-format stream-json</code> ·{' '}
              <code>--no-cache</code>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {COMMAND_GROUPS.map((item) => (
              <div
                key={item.cmd}
                className="pt-4 border-t border-neutral-300 dark:border-neutral-800 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <code className="font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {item.cmd}
                  </code>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 shrink-0">
                    {item.mode}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed m-0">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-neutral-300 dark:border-neutral-800 pt-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-bold text-2xl sm:text-3xl text-black dark:text-white m-0">
              Pair the Terminal CLI with our live Code-Mode MCP Gateway.
            </h2>
            <p className="text-sm text-neutral-800 dark:text-neutral-200 m-0">
              Run <code>khalidnaami mcp config antigravity</code> to wire{' '}
              <code>https://mcp.khalidnaami.com/mcp</code> in 1 second.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/mcp"
              className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 !no-underline transition"
            >
              Open MCP Hub <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <Link
              to="/blog"
              className="px-5 py-3 rounded-full border border-neutral-300 dark:border-neutral-700 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 hover:border-sky-500 !no-underline transition"
            >
              <Layers className="w-4 h-4" /> Explore Research Blog
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
