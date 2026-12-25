---
name: khalidnaami-cli
description: Official Khalid Naami Terminal CLI (`khalidnaami` / `kn` v2.0.0) — 30-capability zero-dependency Node.js CLI with TrueColor ReplSkin, deterministic `--json` & `--output-format stream-json` agent modes, live Code-Mode MCP integration (`mcp.khalidnaami.com/mcp`), offline Quantitative Finance engine (Black-Scholes Greeks, Kelly Criterion, Sharpe/Sortino, Compounding), Security/SEO auditor, Secret scanner, and terminal games.
---

# Khalid Naami Official Terminal CLI (`khalidnaami` / `kn` v2.0.0)

Zero-dependency ES module (`Node.js >= 18`, ~45ms boot) connecting humans and AI agents to [khalidnaami.com](https://khalidnaami.com) and `https://mcp.khalidnaami.com/mcp`.

## 1-Command Install
- **Windows (PowerShell):** `irm https://khalidnaami.com/cli/install.ps1 | iex`
- **macOS / Linux:** `curl -fsSL https://khalidnaami.com/cli/install.sh | sh`
- **Zero-Install:** `curl -fsSLO https://khalidnaami.com/cli/khalidnaami.mjs && node khalidnaami.mjs doctor`

## Deterministic Agent Commands (`--json` / `--output-format stream-json`)
- `khalidnaami doctor --json` — Live edge latency check (`khalidnaami.com`, `mcp.khalidnaami.com/health`, `/.well-known/mcp.json`)
- `khalidnaami profile --json` — Verified bio, philosophy, KRONVEX pillars & contact emails
- `khalidnaami search "<query>" --json` — Live fuzzy search via Code-Mode MCP across 26 articles, 200 books, resume & projects
- `khalidnaami blog --json` / `khalidnaami blog read <slug|#> --json` — List or read full research articles
- `khalidnaami books [read|toread|search <q>] --json` — Query the curated 200-book library
- `khalidnaami resume --json` — Experience, education & publications
- `khalidnaami greeks <S> <K> <days> <iv%> [r%] --json` — Offline Black-Scholes-Merton pricing & 1st/2nd-order Greeks
- `khalidnaami kelly <winProb%> <ratio> [--bankroll 10000] --json` — Kelly Criterion optimal position sizing
- `khalidnaami sharpe <r1,r2,...> [--rf 4.5] --json` — Sharpe, Sortino, Volatility, Max Drawdown & CAGR
- `khalidnaami compound <principal> <rate%> <years> --json` — Compound wealth trajectory
- `khalidnaami audit <url> --json` — Live Security Headers + SEO/GEO/AEO score out of 100
- `khalidnaami scan [dir] --json` — Recursive secret leak scanner (redacted matches, non-zero exit on leak)
- `khalidnaami bench --json` — Local SHA-256 MB/s, Prime Sieve & AI Readiness Tier
- `khalidnaami mcp config <antigravity|claude-desktop|claude-code|cursor|vscode|windsurf|zed|codex>` — Generate MCP config
