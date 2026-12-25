---
name: khalidnaami-cli
description: Official Khalid Naami Terminal CLI (`khalidnaami` / `kn` v2.1.0) — 22-capability zero-dependency Node.js CLI native to khalidnaami.com with TrueColor ReplSkin, deterministic `--json` & `--output-format stream-json` agent modes, live Code-Mode MCP (`mcp.khalidnaami.com/mcp`), 26 research articles, 200 books, Zoro AI search, Intelligence Knowledge Graph, Mewtwo arcade, and offline Black-Scholes Greeks / Kelly / Sharpe engine.
---

# Khalid Naami Official Terminal CLI (`khalidnaami` / `kn` v2.1.0)

Zero-dependency ES module (`Node.js >= 18`, ~45ms boot) built exclusively for [khalidnaami.com](https://khalidnaami.com) and `https://mcp.khalidnaami.com/mcp`.

## 1-Command Install
- **Windows (PowerShell):** `irm https://khalidnaami.com/cli/install.ps1 | iex`
- **macOS / Linux:** `curl -fsSL https://khalidnaami.com/cli/install.sh | sh`
- **Zero-Install:** `curl -fsSLO https://khalidnaami.com/cli/khalidnaami.mjs && node khalidnaami.mjs doctor`

## Deterministic Agent Commands (`--json` / `--output-format stream-json`)
- `khalidnaami doctor --json` — Live check of khalidnaami.com, mcp.khalidnaami.com/health, manifest & RSS
- `khalidnaami profile --json` / `contact --json` — Verified bio, philosophy, KRONVEX pillars & contact details
- `khalidnaami search "<query>" --json` — Live Code-Mode MCP search across 26 articles, 200 books, resume & projects
- `khalidnaami zoro "<question>" --json` — Zoro AI Research Assistant with sourced excerpts & URLs
- `khalidnaami blog [list|read <slug|#>|tags|stats] --json` — Articles, full Markdown reader, tags & archive stats
- `khalidnaami books [all|read|toread|search <q>|random] --json` — Query the curated 200-book library
- `khalidnaami resume --json` / `experience` / `education` / `articles` — Structured CV & publications
- `khalidnaami projects --json` / `timeline --json` — Flagship projects & 2022–2026 milestones
- `khalidnaami graph [tag] --json` — Intelligence Knowledge Graph connecting topics & articles
- `khalidnaami game --json` — Mewtwo Pokéball Collector arcade stats (interactive in TTY)
- `khalidnaami greeks <S> <K> <days> <iv%> [r%] --json` — Offline Black-Scholes-Merton + Vanna/Charm
- `khalidnaami kelly <winProb%> <ratio> --json` — Kelly Criterion optimal position sizing
- `khalidnaami sharpe <r1,r2,...> --rf 4.5 --json` — Sharpe, Sortino, Volatility, Max Drawdown & CAGR
- `khalidnaami mcp config <antigravity|claude-desktop|claude-code|cursor|vscode|windsurf|zed|codex>` — MCP setup generator
