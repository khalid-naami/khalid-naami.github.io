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
  Terminal,
  Zap,
} from 'lucide-react';
import Layout from '@theme/Layout';

type InstallTab = 'windows' | 'unix' | 'cargo' | 'agent';
type DemoTab = 'repl' | 'doctor' | 'search' | 'blog' | 'books' | 'greeks' | 'mcp';

const INSTALL_SNIPPETS: Record<
  InstallTab,
  { label: string; shell: string; cmd: string; note: string }
> = {
  windows: {
    label: 'Windows (PowerShell)',
    shell: 'PowerShell',
    cmd: 'irm https://khalidnaami.com/cli/install.ps1 | iex',
    note: 'Downloads standalone khalidnaami.exe from GitHub Releases into %USERPROFILE%\\.khalidnaami\\bin, updates User PATH, and prints SHA-256. Zero Node.js or Python needed.',
  },
  unix: {
    label: 'macOS / Linux',
    shell: 'Bash / Zsh',
    cmd: 'curl -fsSL https://khalidnaami.com/cli/install.sh | sh',
    note: 'Detects macOS (Apple Silicon / Intel) or Linux x64, installs native binary to ~/.khalidnaami/bin/khalidnaami.',
  },
  cargo: {
    label: 'Build from Source (Rust)',
    shell: 'Cargo',
    cmd: 'cargo install --git https://github.com/khalid-naami/khalid-naami.github.io khalidnaami',
    note: 'Compiles directly from cli/Cargo.toml using your local Rust toolchain (opt-level = "z", LTO enabled).',
  },
  agent: {
    label: 'AI Agent Skill',
    shell: 'SKILL.md',
    cmd: 'curl -fsSLO https://khalidnaami.com/cli/SKILL.md',
    note: 'Drop into .gemini/skills/, .claude/skills/, or .cursor/rules/ so agents run khalidnaami with deterministic --json output.',
  },
};

const TERMINAL_DEMOS: Record<DemoTab, { label: string; command: string; output: string }> = {
  repl: {
    label: 'Interactive REPL',
    command: 'khalidnaami',
    output: `  ██╗  ██╗██╗  ██╗ █████╗ ██╗     ██╗██████╗     ███╗   ██╗ █████╗  █████╗ ███╗   ███╗██╗
  ██║ ██╔╝██║  ██║██╔══██╗██║     ██║██╔══██╗    ████╗  ██║██╔══██╗██╔══██╗████╗ ████║██║
  █████╔╝ ███████║███████║██║     ██║██║  ██║    ██╔██╗ ██║███████║███████║██╔████╔██║██║
  ██╔═██╗ ██╔══██║██╔══██║██║     ██║██║  ██║    ██║╚██╗██║██╔══██║██╔══██║██║╚██╔╝██║██║
  ██║  ██╗██║  ██║██║  ██║███████╗██║██████╔╝    ██║ ╚████║██║  ██║██║  ██║██║ ╚═╝ ██║██║

  khalidnaami CLI v1.0.0 · Pure Rust · Founder of KRONVEX · Live Code-Mode MCP
  https://khalidnaami.com · https://mcp.khalidnaami.com/mcp · https://kronvex.org

  Type any command (e.g. doctor, blog, search polars, greeks 580 600 30 22), /json, /help, or /exit.

khalidnaami ❯ `,
  },
  doctor: {
    label: 'doctor',
    command: 'khalidnaami doctor',
    output: `◈ khalidnaami Doctor — Live Edge Diagnostics
  Host: windows / x86_64  ·  CLI v1.0.0

  [PASS] Website        HTTP 200    64ms  https://khalidnaami.com
  [PASS] MCP Health     HTTP 200    38ms  https://mcp.khalidnaami.com/health
  [PASS] MCP Manifest   HTTP 200    41ms  https://khalidnaami.com/.well-known/mcp.json`,
  },
  search: {
    label: 'search --json',
    command: 'khalidnaami search "polars" --category blog --json',
    output: `{
  "query": "polars",
  "category": "blog",
  "totalMatches": 1,
  "results": [
    {
      "type": "blog",
      "slug": "polars-fintech-high-performance-data-frames",
      "title": "Polars in Fintech: Next-Gen High-Performance DataFrames",
      "date": "2026-01-19",
      "url": "https://khalidnaami.com/blog/polars-fintech-high-performance-data-frames/"
    }
  ]
}`,
  },
  blog: {
    label: 'blog',
    command: 'khalidnaami blog --limit 4',
    output: `◈ khalidnaami.com Blog (4 articles)

   1. 2026-04-06  Bond Yields Rise: Why the Fed Is Making a Mistake
      bond-yields-rise-fed-policy-mistake (6 min read)
   2. 2026-04-05  The Credit Cycle: Where Are We in the Downswing?
      credit-cycle-downswing-analysis (7 min read)
   3. 2026-04-04  ECB Policy Mistake: Why European Banks Buy Safety
      ecb-policy-mistake-european-banks-buy-safety (6 min read)
   4. 2026-01-19  Polars in Fintech: Next-Gen High-Performance DataFrames
      polars-fintech-high-performance-data-frames (8 min read)

  Tip: Read any full article via \`khalidnaami blog read 1\` or \`khalidnaami blog read <slug>\``,
  },
  books: {
    label: 'books',
    command: 'khalidnaami books --filter taleb',
    output: `◈ Khalid Naami Books (all — showing 3 of 3)

   1. [READ] Skin in the Game: Hidden Asymmetries in Daily Life — Nassim Nicholas Taleb
   2. [READ] The Black Swan: The Impact of the Highly Improbable — Nassim Nicholas Taleb
   3. [NEXT] Fooled by Randomness: The Hidden Role of Chance in Life and in the Markets — Nassim Nicholas Taleb`,
  },
  greeks: {
    label: 'greeks (Rust)',
    command: 'khalidnaami greeks 580 600 30 22 4.5',
    output: `◈ Black-Scholes Options Greeks (S=580 · K=600 · T=30d · IV=22% · r=4.5%)

  METRIC                         CALL            PUT
  Theoretical Price            7.3679        25.1520
  Delta (Δ)                    0.3264        -0.6736
  Gamma (Γ)                    0.0099         0.0099
  Vega (ν / 1% IV)             0.5993         0.5993
  Theta (Θ / day)             -0.2449        -0.1712
  Rho (ρ / 1% r)               0.1494        -0.3419
  Vanna (∂Δ/∂σ)                0.8693         0.8693
  Charm (∂Δ/∂t day)            0.0054         0.0054`,
  },
  mcp: {
    label: 'mcp config',
    command: 'khalidnaami mcp config antigravity',
    output: `◈ MCP Config for antigravity (~/.gemini/config/mcp_config.json)

{
  "mcpServers": {
    "khalidnaami": {
      "url": "https://mcp.khalidnaami.com/mcp"
    }
  }
}`,
  },
};

const COMMAND_GROUPS = [
  {
    cmd: 'khalidnaami',
    mode: 'REPL',
    desc: 'Launch branded interactive terminal REPL with `/json` output toggle, `/help`, and `/exit`',
  },
  {
    cmd: 'khalidnaami doctor',
    mode: 'Edge',
    desc: 'Probe live HTTP status & latency of khalidnaami.com, mcp.khalidnaami.com/health & manifest',
  },
  {
    cmd: 'khalidnaami search "<q>"',
    mode: 'MCP',
    desc: 'Live fuzzy search via Code-Mode MCP across blog posts, 200 books, resume, projects & pages',
  },
  {
    cmd: 'khalidnaami blog [list|read <slug|#>]',
    mode: 'Blog',
    desc: 'List all 26 quantitative finance, AI & macro articles or read any full Markdown article in terminal',
  },
  {
    cmd: 'khalidnaami books [read|to-read|all]',
    mode: 'Library',
    desc: 'Browse or filter all 200 curated books (`--filter taleb --limit 10 --json`)',
  },
  {
    cmd: 'khalidnaami resume [exp|edu|articles]',
    mode: 'Resume',
    desc: 'Inspect Khalid Naami career experience, academic specializations, and selected publications',
  },
  {
    cmd: 'khalidnaami profile / projects / timeline',
    mode: 'Identity',
    desc: 'Verified bio, KRONVEX three pillars, open-source quantitative projects & 2022–2026 journey',
  },
  {
    cmd: 'khalidnaami mcp [discover|tools|config <client>]',
    mode: 'MCP',
    desc: 'Query live mcp.khalidnaami.com/mcp and emit ready-to-paste configs for 8 AI coding agents',
  },
  {
    cmd: 'khalidnaami greeks <S> <K> <days> <iv%> [r%]',
    mode: 'Quant',
    desc: 'Offline pure-Rust Black-Scholes pricer + Delta, Gamma, Vega, Theta, Rho, Vanna & Charm',
  },
  {
    cmd: 'khalidnaami open <page>',
    mode: 'Utility',
    desc: 'Print canonical URLs for home, blog, books, resume, mcp, cli, intelligence, kronvex & github',
  },
];

export default function CliPage() {
  const [installTab, setInstallTab] = useState<InstallTab>('windows');
  const [demoTab, setDemoTab] = useState<DemoTab>('repl');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const activeInstall = INSTALL_SNIPPETS[installTab];
  const activeDemo = TERMINAL_DEMOS[demoTab];

  const copyInstall = () => {
    navigator.clipboard?.writeText(activeInstall.cmd).catch(() => {});
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <Layout
      title="Official Rust CLI (khalidnaami)"
      description="Standalone pure-Rust terminal CLI for khalidnaami.com — zero runtime dependencies, live Code-Mode MCP search, 26 research articles, 200 books, and offline Black-Scholes Options Greeks."
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16 text-black dark:text-white">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-sky-700 dark:text-sky-400 uppercase">
              <Terminal className="w-4 h-4" aria-hidden="true" />
              OFFICIAL TERMINAL CLI · PURE RUST v1.0.0
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-black dark:text-white m-0">
              Query <span className="text-sky-700 dark:text-sky-400">khalidnaami.com</span> &amp;
              Options Greeks from One Native Rust Binary.
            </h1>
            <p className="text-base sm:text-lg text-black dark:text-white leading-relaxed max-w-3xl m-0">
              Compiled in pure <strong>Rust</strong> with LTO and zero runtime dependencies (no
              Node.js or Python needed). Features an interactive REPL, deterministic{' '}
              <code>--json</code> output for AI agents, live Code-Mode MCP queries, full blog &amp;
              book archive access, and an offline <strong>Black-Scholes + Vanna/Charm</strong>{' '}
              Options Greeks calculator.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://github.com/khalid-naami/khalid-naami.github.io/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold text-sm inline-flex items-center gap-2 !no-underline hover:opacity-90 transition"
              >
                <Download className="w-4 h-4" /> GitHub Releases (Win / macOS / Linux)
              </a>
              <a
                href="/cli/SKILL.md"
                download="SKILL.md"
                className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-sm font-bold text-black dark:text-white inline-flex items-center gap-2 !no-underline transition"
              >
                <BookOpen className="w-4 h-4" /> Download SKILL.md
              </a>
              <Link
                to="/mcp"
                className="px-4 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-sm font-bold text-black dark:text-white inline-flex items-center gap-1.5 !no-underline transition"
              >
                Code-Mode MCP <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {/* 4-Card Metrics */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-s border-slate-300 dark:border-slate-800 pt-6 lg:pt-0 lg:ps-8">
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-sky-700 dark:text-sky-400">
                Rust
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Single Native Binary · &lt;5ms
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                0 Runtime
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                No Node / Python Required
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                --json
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                Agent-Native Output Mode
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-black dark:text-white">
                12 Cmds
              </div>
              <div className="font-mono text-[11px] text-black/80 dark:text-white/80 mt-1">
                MCP + Blog + Books + Greeks
              </div>
            </div>
          </div>
        </section>

        {/* 1-Line Install Section */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" /> Quick Install
              </div>
              <h2 className="text-2xl font-bold text-black dark:text-white mt-1 mb-0">
                Install <code className="bg-transparent p-0">khalidnaami</code> in One Command
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(INSTALL_SNIPPETS) as InstallTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInstallTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border cursor-pointer transition ${
                    installTab === tab
                      ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                      : 'bg-transparent border-slate-300 dark:border-slate-700 text-black dark:text-white hover:border-sky-500'
                  }`}
                >
                  {INSTALL_SNIPPETS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div
            dir="ltr"
            className="rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-neutral-950 p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-black dark:text-white">
              <span className="font-bold">{activeInstall.shell}</span>
              <button
                type="button"
                onClick={copyInstall}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-black text-black dark:text-white hover:border-sky-500 cursor-pointer transition"
              >
                {copiedCmd ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedCmd ? 'Copied' : 'Copy Command'}
              </button>
            </div>
            <pre className="text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed text-sky-700 dark:text-sky-400 m-0 bg-transparent p-0 border-0">
              <code className="bg-transparent p-0">{activeInstall.cmd}</code>
            </pre>
            <p className="text-xs text-black/80 dark:text-white/80 m-0">{activeInstall.note}</p>
          </div>
        </section>

        {/* Interactive Terminal Preview */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" /> Live Output Preview
              </div>
              <h2 className="text-2xl font-bold text-black dark:text-white mt-1 mb-0">
                Inspect Commands &amp; Quantitative Output
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(TERMINAL_DEMOS) as DemoTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDemoTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border cursor-pointer transition ${
                    demoTab === tab
                      ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                      : 'bg-transparent border-slate-300 dark:border-slate-700 text-black dark:text-white hover:border-sky-500'
                  }`}
                >
                  {TERMINAL_DEMOS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div
            dir="ltr"
            className="rounded-xl border border-slate-300 dark:border-slate-800 bg-neutral-950 text-white overflow-hidden shadow-lg"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-800 text-xs font-mono text-neutral-300">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="ms-2 text-sky-400 font-bold">$ {activeDemo.command}</span>
              </div>
              <span className="text-neutral-400">rust-cli · v1.0.0</span>
            </div>
            <pre className="p-4 sm:p-5 text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed text-neutral-100 m-0 bg-transparent border-0">
              <code className="bg-transparent p-0">{activeDemo.output}</code>
            </pre>
          </div>
        </section>

        {/* Full Command Reference */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-12 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" /> Command Reference
              </div>
              <h2 className="text-2xl font-bold text-black dark:text-white mt-1 mb-0">
                All Built-In Capabilities
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-black/80 dark:text-white/80">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Read-only · Pure Rustls TLS · Zero telemetry
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {COMMAND_GROUPS.map((row) => (
              <div
                key={row.cmd}
                className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-baseline"
              >
                <div className="md:col-span-5 flex items-center gap-2.5 flex-wrap">
                  <code className="text-xs sm:text-sm font-mono font-bold text-sky-700 dark:text-sky-400 bg-transparent p-0">
                    {row.cmd}
                  </code>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-neutral-800 text-black dark:text-white">
                    {row.mode}
                  </span>
                </div>
                <p className="md:col-span-7 text-xs sm:text-sm text-black/85 dark:text-white/85 m-0">
                  {row.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-slate-300 dark:border-slate-800 pt-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-black dark:text-white m-0">
              Built in Pure Rust. Zero Impact on GitHub Pages.
            </h2>
            <p className="text-sm text-black/85 dark:text-white/85 m-0">
              Binaries are compiled and verified with SHA-256 via GitHub Actions Releases, while
              source code lives openly in <code>cli/</code>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://github.com/khalid-naami/khalid-naami.github.io/tree/main/cli"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold text-sm inline-flex items-center gap-2 !no-underline hover:opacity-90 transition"
            >
              Inspect Rust Source <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://kronvex.org/cli"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 !no-underline hover:border-sky-500 transition"
            >
              Visit KRONVEX CLI <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </a>
          </div>
        </section>
      </div>
    </Layout>
  );
}
