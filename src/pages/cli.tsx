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
  | 'zoro'
  | 'graph'
  | 'blog'
  | 'books'
  | 'game'
  | 'greeks'
  | 'kelly'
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
    output: `     ◢██████████◣
   ◢██▀  ◢◈◣   ▀██◣     ██╗  ██╗ ██╗  ██╗  █████╗  ██╗      ██╗ ██████╗     ███╗   ██╗  █████╗   █████╗  ███╗   ███╗ ██╗
  ██  ██◢◤ ██◣  ██      ██║ ██╔╝ ██║  ██║ ██╔══██╗ ██║      ██║ ██╔══██╗    ████╗  ██║ ██╔══██╗ ██╔══██╗ ████╗ ████║ ██║
  ██  ███  ██◥◣ ██      █████╔╝  ███████║ ███████║ ██║      ██║ ██║  ██║    ██╔██╗ ██║ ███████║ ███████║ ██╔████╔██║ ██║
  ██  ██◥◣ ██ ████      ██╔═██╗  ██╔══██║ ██╔══██║ ██║      ██║ ██║  ██║    ██║╚██╗██║ ██╔══██║ ██╔══██║ ██║╚██╔╝██║ ██║
   ◥██▄  ◥◆◤   ▄██◤     ██║  ██╗ ██║  ██║ ██║  ██║ ███████╗ ██║ ██████╔╝    ██║ ╚████║ ██║  ██║ ██║  ██║ ██║ ╚═╝ ██║ ██║
     ◥██████████◤       ╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚══════╝ ╚═╝ ╚═════╝     ╚═╝  ╚═══╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝     ╚═╝ ╚═╝

  ◈ KHALID NAAMI · Founder & CEO of KRONVEX · Quantitative Finance · AI & Systems
    "He who owns the data, owns the market."

  Explore khalidnaami.com from your terminal:
  1. Archive:  profile, blog, books, resume, projects, timeline
  2. AI & Lab: zoro "polars", graph, search "macro", greeks 100 105 30 25 4.5, game
  3. MCP & UI: doctor, mcp config, /help · /json · /crest · /theme

  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ● khalidnaami.com · 26 Articles · 200 Books · Zoro AI · Mewtwo Game · MCP  │
  ╰────────────────────────────────────────────────────────────────────────────╯

  Workspace: ~/projects   │   v2.1.0   │   mcp.khalidnaami.com/mcp   │   theme:quant

  ────────────────────────────────────────────────────────────────────────────
  ~/projects (khalidnaami v2.1.0)   ·   mcp.khalidnaami.com/mcp (read-only)   ·   theme:quant
  ❯ `,
  },
  zoro: {
    label: 'zoro (AI RAG)',
    command: 'khalidnaami zoro "polars fintech"',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Zoro AI Research Assistant  Question: "polars fintech" (4 sources · 142ms)│
  ╰────────────────────────────────────────────────────────────────────────────╯

  ◈ Grounded Synthesis from "Polars in Fintech: Next-Gen High-Performance DataFrames"
  Polars uses an Apache Arrow columnar memory format and Rust multi-threaded lazy
  execution to outperform single-threaded Pandas by orders of magnitude on tick data…

  ◈ Verified Citations from khalidnaami.com
    [1] Polars in Fintech: Next-Gen High-Performance DataFrames (blog)
        https://khalidnaami.com/blog/polars-fintech-high-performance-data-frames/
    [2] Quant & Full-Stack Systems Architect (experience)
        https://khalidnaami.com/resume/experience/

  ◈ Full interactive RAG chat: https://khalidnaami.com/chat/`,
  },
  graph: {
    label: 'graph (/intelligence)',
    command: 'khalidnaami graph',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Intelligence Knowledge Graph  26 Articles · Topic Nodes (live MCP)       │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ◈ Top Research Clusters
    Science & Technology       ████████████████████████ 15 articles
    Global Economy             ██████████████████       11 articles
    Global Macro               ██████████████████       11 articles
    Credit Markets             █████████████            8 articles
    Shadow Banking             █████████████            8 articles
    Python                     ███████████              7 articles

  ◈ Strongest Topic Co-Occurrences
    ◈ Global Economy ↔ Global Macro (11 shared articles)
    ◈ Credit Markets ↔ Global Economy (8 shared articles)

  ◈ Inspect a cluster: khalidnaami graph python  ·  Web D3 Graph: https://khalidnaami.com/intelligence/`,
  },
  blog: {
    label: 'blog (26)',
    command: 'khalidnaami blog',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Research Blog  26 published articles  (118ms MCP)                        │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌────┬────────────┬────────────────────────────────┬──────────────────────────────────────────────────┐
  │ #  │ DATE       │ TAGS                           │ TITLE                                            │
  ├────┼────────────┼────────────────────────────────┼──────────────────────────────────────────────────┤
  │ 1  │ 2026-07-06 │ Global Economy, Credit Markets │ Bond Yields Rise: Why the Fed Is Making a Mista… │
  │ 2  │ 2026-07-06 │ Global Economy, Credit Markets │ The Credit Cycle: Where Are We in the Downswing? │
  │ 3  │ 2026-07-06 │ Global Economy, Credit Markets │ ECB Policy Mistake: Why European Banks Buy Safe… │
  └────┴────────────┴────────────────────────────────┴──────────────────────────────────────────────────┘

  ◈ Read: khalidnaami blog read 1  ·  Tags: blog tags  ·  Stats: blog stats`,
  },
  books: {
    label: 'books (200)',
    command: 'khalidnaami books search taleb',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Curated Books Library  Search "taleb" (3)  (112ms MCP)                   │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌────┬─────────┬────────────────────────────────────────────┬───────────────────────┐
  │ #  │ STATUS  │ TITLE                                      │ AUTHOR                │
  ├────┼─────────┼────────────────────────────────────────────┼───────────────────────┤
  │ 1  │ READ    │ Skin in the Game: Hidden Asymmetries in D… │ Nassim Nicholas Taleb │
  │ 2  │ READ    │ The Black Swan: The Impact of the Highly … │ Nassim Nicholas Taleb │
  │ 3  │ TO-READ │ Fooled by Randomness: The Hidden Role of … │ Nassim Nicholas Taleb │
  └────┴─────────┴────────────────────────────────────────────┴───────────────────────┘`,
  },
  game: {
    label: 'game (Mewtwo)',
    command: 'khalidnaami game',
    output: `  ◈ MEWTWO POKÉBALL COLLECTOR   SCORE:180   WAVE:2   x3   ♥♥♥   [←/→ · A/D · Q]
  ╔════════════════════════════════════════════════╗
  ║   ·       ◉                    ★       ·       ║
  ║                     ·   ✖                      ║
  ║     ◉                           ·              ║
  ║           ·                      ◉             ║
  ║                     ◢M◣                        ║
  ╚════════════════════════════════════════════════╝
  ◉ Pokéball (+10)   ★ Master Ball (+50)   ✖ Shadow Orb (-1 ♥)   BEST: 320`,
  },
  greeks: {
    label: 'greeks (BSM)',
    command: 'khalidnaami greeks 100 105 30 25 4.5',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Black-Scholes Options Greeks  S=100 · K=105 · T=30d · I…  (100% offline) │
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
  └───────────────────┴─────────┴─────────┘

  d1 = -0.5933  ·  d2 = -0.665  ·  Project: github.com/khalid-naami/black-scholes-option`,
  },
  kelly: {
    label: 'kelly (Sizing)',
    command: 'khalidnaami kelly 55 1.8 --bankroll 10000',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ Kelly Criterion Sizing  Win=55% · Payoff=1.8:1 · $10,0…  (POSITIVE EDGE) │
  ╰────────────────────────────────────────────────────────────────────────────╯

  ┌───────────────────────┬──────────┬────────────┬─────────────────────────────────────────┐
  │ STRATEGY              │ FRACTION │ ALLOCATION │ RISK PROFILE                            │
  ├───────────────────────┼──────────┼────────────┼─────────────────────────────────────────┤
  │ Full Kelly (1.0x)     │ 30%      │ $3,000     │ Max log-growth · high volatility        │
  │ Half Kelly (0.5x)     │ 15%      │ $1,500     │ 75% growth · 50% variance (recommended) │
  │ Quarter Kelly (0.25x) │ 7.5%     │ $750       │ Institutional drawdown protection       │
  └───────────────────────┴──────────┴────────────┴─────────────────────────────────────────┘

      Expected Value / Unit    +0.54
      Log Growth / Trade       7.698%`,
  },
  mcp: {
    label: 'mcp config',
    command: 'khalidnaami mcp config antigravity',
    output: `  ╭────────────────────────────────────────────────────────────────────────────╮
  │ ◈ MCP Config Generator  Client: antigr…  (https://mcp.khalidnaami.com/mcp) │
  ╰────────────────────────────────────────────────────────────────────────────╯

  {
    "mcpServers": {
      "khalidnaami": {
        "type": "http",
        "url": "https://mcp.khalidnaami.com/mcp"
      }
    }
  }

  ◈ Supported clients: antigravity · claude-desktop · claude-code · cursor · vscode · windsurf · zed · codex`,
  },
};

const COMMAND_GROUPS = [
  { cmd: 'khalidnaami / kn', mode: 'REPL', desc: 'Launch TrueColor KN Quant-Lattice interactive ReplSkin with Tab autocomplete, history & /json toggle' },
  { cmd: 'khalidnaami profile | about | contact', mode: 'Identity', desc: 'Display verified bio, philosophy ("He who owns the data, owns the market."), KRONVEX pillars, LinkedIn & contact emails' },
  { cmd: 'khalidnaami blog [list|read|tags|stats]', mode: 'Blog', desc: 'Browse all 26 quantitative finance, Python & macro articles, read full Markdown in ANSI, or view archive stats' },
  { cmd: 'khalidnaami books [all|read|toread|search|random]', mode: 'Books', desc: 'Explore the 200-book library (94 already read + 106 to-read) or draw a random curated recommendation' },
  { cmd: 'khalidnaami resume | experience | education | articles', mode: 'Resume', desc: 'Inspect structured career history, academic background & featured publications via live MCP' },
  { cmd: 'khalidnaami projects | timeline', mode: 'Portfolio', desc: 'Explore Dashboard Options v3, Seasonality-data, Black-Scholes-Option, Financial-Dashboard, Zoro AI & 2022–2026 milestones' },
  { cmd: 'khalidnaami search "<query>"', mode: 'MCP', desc: 'Live Code-Mode MCP fuzzy search across all 26 blog articles, 200 books, resume & flagship projects' },
  { cmd: 'khalidnaami zoro "<question>"', mode: 'Zoro AI', desc: 'Zoro AI Research Assistant (/chat/) — retrieves grounded excerpts & citations from khalidnaami.com articles' },
  { cmd: 'khalidnaami graph [tag]', mode: 'Graph', desc: 'Intelligence Knowledge Graph (/intelligence/) — visualizes topic clusters & co-occurring article links' },
  { cmd: 'khalidnaami game | mewtwo', mode: 'Game', desc: 'Play the locked alternate-screen Mewtwo Pokéball Collector arcade (/game/) in TrueColor ANSI with saved high scores' },
  { cmd: 'khalidnaami greeks <S> <K> <d> <iv%> [r%]', mode: 'Quant', desc: 'Offline Black-Scholes-Merton pricing + 1st & 2nd-order Greeks (Delta, Gamma, Vega, Theta, Rho, Vanna, Charm)' },
  { cmd: 'khalidnaami kelly <win%> <ratio> [--bankroll]', mode: 'Quant', desc: 'Full, Half & Quarter Kelly Criterion optimal sizing + expected geometric growth rate' },
  { cmd: 'khalidnaami sharpe <r1,r2,...> [--rf]', mode: 'Quant', desc: 'Annualized Sharpe Ratio, Sortino Ratio, Volatility, Max Drawdown & CAGR calculator' },
  { cmd: 'khalidnaami doctor', mode: 'Edge', desc: 'Live latency check of khalidnaami.com, mcp.khalidnaami.com/health, /.well-known/mcp.json & RSS feed' },
  { cmd: 'khalidnaami mcp [discover|tools|call|config]', mode: 'MCP', desc: 'Inspect live mcp.khalidnaami.com/mcp, invoke Code-Mode tools, and generate configs for 8 coding agents' },
  { cmd: 'khalidnaami open [page] | completion', mode: 'System', desc: 'Open any khalidnaami.com route, GitHub, LinkedIn, KRONVEX or X in your browser, or generate PowerShell / Bash / Zsh completions' },
  { cmd: 'khalidnaami crest | theme [name]', mode: 'Brand', desc: 'Render the full KN Quant-Lattice emblem or switch 4 TrueColor themes (quant, obsidian, crimson, matrix)' },
  { cmd: 'khalidnaami skill-md | cache | update', mode: 'Agent', desc: 'Export AI Agent SKILL.md, manage local ~/.khalidnaami/cache, or self-update with SHA-256 verification' },
];

export default function CliPage(): React.ReactElement {
  const [installTab, setInstallTab] = useState<InstallTab>('windows');
  const [demoTab, setDemoTab] = useState<DemoTab>('repl');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);

  const activeInstall = INSTALL_SNIPPETS[installTab];
  const activeDemo = TERMINAL_DEMOS[demoTab];
  const cliVersion = (mcpMeta as { cliVersion?: string }).cliVersion ?? '2.1.0';
  const cliCapabilities = (mcpMeta as { cliCapabilities?: number }).cliCapabilities ?? 22;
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
      description="Zero-dependency Node.js Terminal CLI built exclusively for khalidnaami.com — 26 research articles, 200 books, Zoro AI, Intelligence Graph, Mewtwo arcade, live Code-Mode MCP & offline Quant Greeks."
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
              All of <span className="text-sky-700 dark:text-emerald-400">khalidnaami.com</span>{' '}
              Right in Your Terminal.
            </h1>
            <p className="text-base sm:text-lg text-black dark:text-white leading-relaxed max-w-3xl m-0">
              Built exclusively for <strong>khalidnaami.com</strong> with TrueColor{' '}
              <code>ReplSkin</code>, 4 themes, and deterministic <code>--json</code> agent output:
              read all 26 quant &amp; macro articles, explore 200 books, query{' '}
              <strong>Zoro AI</strong> &amp; the <strong>Intelligence Graph</strong>, play the{' '}
              <strong>Mewtwo Arcade</strong>, and run offline{' '}
              <strong>Black-Scholes Greeks / Kelly / Sharpe</strong> math—in{' '}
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
                Zoro · Graph · Mewtwo · Quant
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
                TrueColor ReplSkin &amp; khalidnaami.com Features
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
                {cliCapabilities} Native khalidnaami.com Capabilities
              </h2>
            </div>
            <span className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
              Global flags: <code>--json</code> · <code>-j</code> · <code>--output-format stream-json</code> ·{' '}
              <code>--no-cache</code> · <code>--version</code>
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
              to="/mcp/"
              className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 !no-underline transition"
            >
              Open MCP Hub <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <Link
              to="/game/"
              className="px-5 py-3 rounded-full border border-neutral-300 dark:border-neutral-700 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 hover:border-sky-500 !no-underline transition"
            >
              <Layers className="w-4 h-4" /> Play Mewtwo Web Game
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
