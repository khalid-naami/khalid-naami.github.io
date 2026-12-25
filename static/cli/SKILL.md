---
name: khalidnaami-cli
description: Official Khalid Naami standalone Rust CLI (`khalidnaami` v1.0.0) — zero-runtime-dependency native binary with deterministic `--json` output, live Code-Mode MCP integration (`mcp.khalidnaami.com/mcp`), 26 quant/AI/macro blog articles, 200 curated books, resume, and an offline Black-Scholes Options Greeks engine (Delta, Gamma, Vega, Theta, Rho, Vanna, Charm).
---

# Khalid Naami Official Rust CLI (`khalidnaami` v1.0.0)

Standalone native Rust binary (no Node.js or Python required) with interactive REPL, deterministic `--json` mode for AI agents, live Code-Mode MCP client, and offline quantitative Options Greeks math.

## Installation
- **Windows (PowerShell):** `irm https://khalidnaami.com/cli/install.ps1 | iex`
- **macOS / Linux:** `curl -fsSL https://khalidnaami.com/cli/install.sh | sh`
- **From Source (Rust):** `cargo install --git https://github.com/khalid-naami/khalid-naami.github.io khalidnaami`

## Commands (All support `--json`)
- `khalidnaami` — Launch interactive REPL (`/json` toggle, `/help`, `/exit`)
- `khalidnaami doctor --json` — Probe live latency of `khalidnaami.com` & `mcp.khalidnaami.com/health`
- `khalidnaami profile --json` — Verified Khalid Naami identity, KRONVEX pillars, and links
- `khalidnaami search "<query>" [--category all|blog|books|resume|projects|pages] [--limit N] --json`
- `khalidnaami blog [list [--tag <t>] | read <slug|#>] --json`
- `khalidnaami books [read|to-read|all] [--filter <q>] [--limit N] --json`
- `khalidnaami resume [exp|edu|articles|all] --json`
- `khalidnaami projects --json` / `khalidnaami timeline --json`
- `khalidnaami mcp [discover|tools|config <antigravity|claude-desktop|claude-code|cursor|vscode|windsurf|cline|codex>] --json`
- `khalidnaami greeks <spot> <strike> <days> <iv%> [rate%] --json` — Offline Black-Scholes + 1st & 2nd-order Greeks
- `khalidnaami open <home|blog|books|resume|mcp|cli|kronvex>`
