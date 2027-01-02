<p align="center">
  <img src="./static/img/khalid-banner.svg" alt="Khalid Naami Personal Website & Research Archive Banner" width="100%" />
</p>

<h1 align="center">⚡ Khalid Naami — Personal Website &amp; Research Archive</h1>

<p align="center">
  <strong>Open-source platform and research archive for <a href="https://khalidnaami.com/">khalidnaami.com</a> — built with Vite 8, React 19, TypeScript 7, and Tailwind CSS v4. Covers Quantitative Finance (Options Greeks), Global Macroeconomics, Financial AI, and Data Engineering, complete with a D3.js Second Brain graph, a local Ollama RAG terminal, a 2-tool Code-Mode MCP server, and a zero-dependency Node.js CLI.</strong>
</p>

<p align="center">
  <a href="#-about-this-website--analytical-focus"><b>Analytical Focus</b></a> •
  <a href="#-interactive-features--pages"><b>Features &amp; Pages</b></a> •
  <a href="#-mcp-server--terminal-cli"><b>MCP &amp; CLI</b></a> •
  <a href="#-visual-interface-showcase"><b>Visual Showcase</b></a> •
  <a href="#-site-architecture--build-pipeline"><b>Architecture</b></a> •
  <a href="#-repository-structure"><b>Structure</b></a> •
  <a href="#-local-development--build-guide"><b>Local Setup</b></a>
</p>

<p align="center">
  <a href="https://khalidnaami.com/"><img src="https://img.shields.io/badge/Website-khalidnaami.com-0ea5e9?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Website: khalidnaami.com" /></a>
  <img src="https://img.shields.io/badge/Stack-Vite%208%20%7C%20React%2019%20%7C%20Tailwind%20v4-6366f1?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8 | React 19 | Tailwind v4" />
  <a href="https://khalidnaami.com/mcp/"><img src="https://img.shields.io/badge/MCP%20Server-Code%20Mode%20(~433%20tokens)-8b5cf6?style=for-the-badge" alt="Code-Mode MCP Server" /></a>
  <a href="https://khalidnaami.com/cli/"><img src="https://img.shields.io/badge/CLI-khalidnaami%20v2.1.0%20(Node.js)-10b981?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="khalidnaami CLI v2.1.0" /></a>
</p>

<p align="center">
  <a href="https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp"><img src="https://lobehub.com/badge/mcp/khalid-naami-khalidnaami-mcp" alt="MCP Badge" /></a>
  <img src="https://img.shields.io/badge/i18n-6%20Languages%20(EN%20%7C%20AR%20%7C%20FR%20%7C%20ES%20%7C%20DE%20%7C%20ZH)-14b8a6?style=flat-square" alt="6 Languages" />
  <img src="https://img.shields.io/badge/SEO-Static%20HTML%20%2B%20Schema.org%20%2B%20LLMs.txt-f59e0b?style=flat-square" alt="Static SEO + Schema.org + LLMs.txt" />
  <a href="https://x.com/khalidnaami0"><img src="https://img.shields.io/badge/X-%40khalidnaami0-000000?style=flat-square&logo=x&logoColor=white" alt="@khalidnaami0" /></a>
  <a href="https://www.linkedin.com/in/khalid-naami/"><img src="https://img.shields.io/badge/LinkedIn-Khalid%20Naami-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="https://www.youtube.com/@khalid-naami"><img src="https://img.shields.io/badge/YouTube-%40khalid--naami-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube" /></a>
  <a href="https://www.instagram.com/khalid.naami/"><img src="https://img.shields.io/badge/Instagram-%40khalid.naami-E4405F?style=flat-square&logo=instagram&logoColor=white" alt="Instagram" /></a>
  <a href="https://www.tiktok.com/@khalidnaami7"><img src="https://img.shields.io/badge/TikTok-%40khalidnaami7-000000?style=flat-square&logo=tiktok&logoColor=white" alt="TikTok" /></a>
  <a href="https://www.facebook.com/khalid.naami"><img src="https://img.shields.io/badge/Facebook-khalid.naami-1877F2?style=flat-square&logo=facebook&logoColor=white" alt="Facebook" /></a>
  <a href="https://huggingface.co/khalidnaami"><img src="https://img.shields.io/badge/Hugging%20Face-khalidnaami-FFD21E?style=flat-square&logo=huggingface&logoColor=black" alt="Hugging Face" /></a>
  <a href="https://kronvex.org"><img src="https://img.shields.io/badge/KRONVEX-kronvex.org-1d4ed8?style=flat-square" alt="KRONVEX" /></a>
</p>

---

## ✍️ About This Website & Analytical Focus

**[khalidnaami.com](https://khalidnaami.com/)** is the personal website and research archive of **Khalid Naami** — Founder & CEO of **[KRONVEX](https://kronvex.org)** (building institutional quantitative tools, including **Dashboard Options v3**).

The site publishes independent essays, quantitative frameworks, and technical walkthroughs, paired with interactive browser tools, a Cloudflare Workers MCP endpoint, and a standalone terminal CLI backed by the same static build artifacts.

### Domains Covered

| Domain | Focus Areas | Core Topics & Stack |
|---|---|---|
| **📈 1. Quantitative Finance & Options Greeks** | Market microstructure, dealer positioning, **Gamma Exposure (`GEX`)**, `0DTE` flows, and higher-order Greeks (**`Delta`**, **`Gamma`**, **`Vanna`**, **`Charm`**, **`Vomma`**, **`Vega`**). | Black-Scholes-Merton pricing, Kelly sizing, volatility surfaces, and options flow modeling. |
| **🌍 2. Global Macroeconomics** | Sovereign debt cycles, central bank liquidity, FX interventions, repo/collateral stress, credit downswings, and housing/labor market dynamics. | Cross-asset macro indicators, sovereign bond yields, and monetary transmission. |
| **🧠 3. Financial AI & Data Engineering** | Practical AI systems, client-side Retrieval-Augmented Generation (`RAG`), local LLMs, and high-throughput quantitative data pipelines. | Python (`Pandas`, `Polars`, `NumPy`, `SciPy`, `Numba`, `Plotly`, `Streamlit`), Ollama (`llama3.2`, `nomic-embed-text`), and MCP Code Mode. |
| **🛠️ 4. Software & Systems Architecture** | Production frontend engineering, static crawler SEO pipelines, interactive visualizations, and zero-dependency CLI/MCP tooling. | Vite 8 (Rolldown), React 19, TypeScript 7, Tailwind CSS v4, D3.js v7, Recharts v3, Leaflet, KaTeX, and Cloudflare Workers. |

---

## 🧩 Interactive Features & Pages

| Page / Feature | Route & Source | What It Does |
|---|---|---|
| **📰 Research Blog & Volume Chart** | [`/blog/`](https://khalidnaami.com/blog/) · [`src/pages/BlogListPage.tsx`](src/pages/BlogListPage.tsx) · [`src/components/Blog/CustomBlogList.tsx`](src/components/Blog/CustomBlogList.tsx) | 26 Markdown research articles with KaTeX math, tag filtering (`/blog/tags/`), reading-time filters, authors directory (`/blog/authors/`), and a Recharts word-volume timeline ([`BlogHistory.tsx`](src/components/BlogHistory.tsx)). |
| **🧠 Second Brain (Intelligence Graph)** | [`/intelligence/`](https://khalidnaami.com/intelligence/) · [`src/components/Intelligence/`](src/components/Intelligence/) | Interactive **D3.js v7 force-directed graph** linking articles by shared tags, sized by word count and shaded by recency, with `d3.quadtree` hover/click inspection. |
| **💻 Zoro AI Terminal (Local Ollama RAG)** | [`/chat/`](https://khalidnaami.com/chat/) · [`src/pages/chat.tsx`](src/pages/chat.tsx) | Client-side RAG interface connecting to **your own local Ollama instance**, embedding articles from [`/graph-data.json`](static/graph-data.json) in the browser and answering with direct source citations. |
| **🔌 Official Code-Mode MCP Hub** | [`/mcp/`](https://khalidnaami.com/mcp/) · [`src/pages/mcp.tsx`](src/pages/mcp.tsx) | Live documentation, schema inspection, and ready-to-copy client configs (Claude, Cursor, VS Code, Antigravity, Windsurf, Zed) for the `khalidnaami-mcp` server. |
| **⌨️ Official Terminal CLI Hub** | [`/cli/`](https://khalidnaami.com/cli/) · [`src/pages/cli.tsx`](src/pages/cli.tsx) | Interactive showcase, real command outputs, and one-line installers (`install.sh` / `install.ps1`) for the zero-dependency `khalidnaami` / `kn` CLI (`v2.1.0`). |
| **🔎 Instant Search & 6-Language i18n** | [`src/components/SearchModal.tsx`](src/components/SearchModal.tsx) · [`src/i18n/`](src/i18n/) | Client-side `Ctrl+K` / `Cmd+K` search across posts, books, resume, CLI, and MCP pages, plus UI localization across **English, Arabic (RTL), French, Spanish, German, and Chinese (`zh-CN`)**. |
| **📊 Live Market & Prediction Tapes** | [`src/components/PolymarketTape/`](src/components/PolymarketTape/) · [`src/components/TickerTape.jsx`](src/components/TickerTape.jsx) | Footer market ticker combining live **Polymarket** event odds with a **TradingView** tape (`S&P 500`, `Nasdaq 100`, `SPY`, `QQQ`, `Gold`, `Silver`, `WTI Oil`, `BTC`, `ETH`, `NVDA`). |
| **📚 Books, Resume, Media & Travel Map** | [`/books/already-read/`](https://khalidnaami.com/books/already-read/) · [`/books/to-read/`](https://khalidnaami.com/books/to-read/) · [`/resume/experience/`](https://khalidnaami.com/resume/experience/) · [`/media/interviews/`](https://khalidnaami.com/media/interviews/) | Curated library (94 books read + 106 to read), work/education/research archive, media appearances, and an interactive **Leaflet** travel map ([`KhalidTravelMap.jsx`](src/components/home/KhalidTravelMap.jsx)). |
| **🎮 Mini-Game (Mewtwo / Mew vs. Pokéballs)** | [`/game/`](https://khalidnaami.com/game/) · [`src/components/PokemonGame/PokemonGame.tsx`](src/components/PokemonGame/PokemonGame.tsx) | HTML5 Canvas + Web Audio API arcade game with interactive mechanics also ported into the terminal CLI. |

---

## 🔌 MCP Server & Terminal CLI

Both developer interfaces run directly off the structured JSON datasets generated by `scripts/generate-mcp-data.mjs` (`static/mcp/data/*.json`) — keeping the website, remote Worker, local `stdio` server, and CLI permanently in sync with zero REST backend overhead.

### 1. Code-Mode MCP Server (`khalidnaami-mcp`)
- **Remote Endpoint (Cloudflare Workers)**: `https://mcp.khalidnaami.com/mcp` ([`cloudflare-mcp-worker/worker.js`](cloudflare-mcp-worker/worker.js))
- **Local `stdio` Runtime**: [`static/mcp/khalidnaami-mcp.mjs`](static/mcp/khalidnaami-mcp.mjs) (zero dependencies, Node.js `>=18`)
- **Token Footprint**: **~433 tokens** via 2-tool Code Mode (`search` + `execute`), with 5 resources and 4 prompts
- **Discovery & Marketplace**: [`/.well-known/mcp.json`](static/.well-known/mcp.json) · [`/mcp/SKILL.md`](static/mcp/SKILL.md) · [LobeHub MCP Marketplace](https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp) · [GitHub Repo](https://github.com/khalid-naami/khalidnaami-mcp)

### 2. Official Terminal CLI (`khalidnaami` / `kn` v2.1.0)
- **Runtime**: Zero-dependency pure Node.js (`>=18`) — [`static/cli/khalidnaami.mjs`](static/cli/khalidnaami.mjs) · [GitHub Repo](https://github.com/khalid-naami/khalidnaami-cli)
- **22 Built-In Capabilities**: Query blog posts, books, resume, profile, and terminal knowledge graph; run Black-Scholes Greeks (`greeks`) and Kelly criterion sizing (`kelly`); launch the terminal Mewtwo arena (`game`).
- **Quick Install**:
  ```bash
  # macOS / Linux
  curl -fsSL https://khalidnaami.com/cli/install.sh | bash

  # Windows (PowerShell)
  irm https://khalidnaami.com/cli/install.ps1 | iex
  ```

---

## 🖼️ Visual Interface Showcase

<p align="center">
  <img src="./static/img/intelligence_graph_mobile_dark_v1.webp" alt="Intelligence Second Brain D3.js Graph" width="48%" />
  <img src="./static/img/chat_terminal_mobile_dark_v4.webp" alt="Zoro Local RAG AI Chat Terminal" width="48%" />
</p>

<p align="center">
  <em>Left: <b>Second Brain Graph</b> connecting articles across Quantitative Finance, Engineering &amp; Macro. Right: <b>Zoro Chat Terminal</b> running local client-side RAG over the archive via Ollama.</em>
</p>

<p align="center">
  <img src="./static/img/lifeline_sequence_diagram_dark.webp" alt="Client-Side Ollama RAG Sequence Diagram" width="96%" />
</p>

<p align="center">
  <em>Sequence diagram showing the browser-side embedding and local Ollama RAG retrieval flow on <code>/chat/</code>.</em>
</p>

---

## 🏗️ Site Architecture & Build Pipeline

`npm run build` executes a 4-stage Node.js + Vite 8 pipeline that compiles Markdown content, generates MCP/CLI data snapshots, bundles split JS chunks with Rolldown, and pre-renders static crawler-ready HTML routes into `dist/` for GitHub Pages (fronted by Cloudflare):

```mermaid
flowchart TD
    subgraph Source["📝 Content & Application Source"]
        MD["blog/*.md (26 posts) & src/pages/*.md\n(KaTeX Math + Frontmatter + Normalized Links)"]
        APP["src/ (React 19 + TypeScript 7 + Tailwind v4\n+ 6-Locale i18n + D3/Recharts/Leaflet)"]
    end

    subgraph Pipeline["⚙️ 4-Stage Build Pipeline (npm run build)"]
        S1["1. scripts/build-content.mjs\nParses Markdown + KaTeX + Trailing-Slash Links"]
        S2["2. scripts/generate-mcp-data.mjs\nBuilds Profile, Blog, Books & Resume JSONs"]
        S3["3. vite build (Vite 8 + Rolldown)\nManual Code Splitting → dist/assets/"]
        S4["4. scripts/postbuild-gh-pages.mjs\nPre-renders Static Route HTML, 404, RSS & Sitemaps"]
    end

    subgraph Artifacts["📦 Generated Data & Distribution Artifacts"]
        GEN["src/generated/{blog-data,pages-data}.json\nstatic/{graph-data,homepage-posts}.json"]
        MCPDATA["static/mcp/data/*.json\n(profile, blog, blog-content, books, resume)"]
        DIST["dist/ (Static HTTP-200 HTML per Route + Schema.org\n+ Clean 404 + sitemap.xml + rss.xml + blog/llms.txt)"]
    end

    subgraph Clients["🌐 Consumers"]
        WEB["khalidnaami.com (GitHub Pages + Cloudflare)\n/blog/ • /intelligence/ • /chat/ • /mcp/ • /cli/ • /game/"]
        MCP["mcp.khalidnaami.com/mcp\n(Cloudflare Worker + Local stdio MCP)"]
        CLI["khalidnaami / kn CLI v2.1.0\n(Zero-Dep Node.js Terminal Client)"]
    end

    MD --> S1 --> GEN
    GEN --> S2 --> MCPDATA
    GEN --> S3
    APP --> S3
    S3 --> S4
    MCPDATA --> S4 --> DIST
    DIST --> WEB
    MCPDATA --> MCP
    MCPDATA --> CLI
```

### Technical SEO & Static Pre-Rendering Highlights
- **Static HTTP-200 Route Entrypoints (`scripts/postbuild-gh-pages.mjs`)**: Every core route, tag page, and blog post gets its own `dist/<route>/index.html` with unique `<title>`, `<meta name="description">`, trailing-slash canonical URL, Open Graph / Twitter tags, `Schema.org` JSON-LD, and rich pre-rendered crawler HTML injected directly from `static/mcp/data/*.json` and `src/generated/blog-data.json`.
- **Clean Zero-Redirect `404.html`**: Missing or removed URLs receive a true HTTP `404` page with `<meta name="robots" content="noindex, nofollow" />` and zero JS redirects — preventing false redirect or duplicate canonical alerts in Search Console.
- **Unified Trailing-Slash Links**: `scripts/build-content.mjs` automatically normalizes internal Markdown links to trailing `/` to match GitHub Pages canonical URLs.
- **Feeds & AI Discovery**: Generates `sitemap.xml`, `sitemap-index.xml`, `/blog/rss.xml`, `/blog/universal-rss.xml`, `/llms.txt`, `/blog/llms.txt`, `/.well-known/mcp.json`, and `/.well-known/agent-card.json` (while disallowing raw `/mcp/data/` JSON files from search engine crawling via `static/robots.txt`).

---

## 📂 Repository Structure

```text
khalid-naami.github.io/
├── .github/workflows/
│   └── github-pages.yml              # Node 24 + npm ci + npm run build → GitHub Pages (dist/)
├── blog/                             # 26 research articles & analyses (.md) + authors.yml
├── cloudflare-mcp-worker/            # Cloudflare Worker (mcp.khalidnaami.com/mcp) + wrangler.toml
├── content/                          # Books, Media & Resume section definitions
├── scripts/
│   ├── build-content.mjs             # Markdown + KaTeX compiler & trailing-slash normalizer
│   ├── generate-mcp-data.mjs         # Generates static/mcp/data/*.json from site content
│   ├── postbuild-gh-pages.mjs        # Static HTML pre-renderer, clean 404, RSS, sitemaps & llms.txt
│   ├── audit-links.mjs               # Internal link & trailing-slash verifier
│   ├── audit-meta.mjs                # Meta tag & canonical auditor
│   └── audit-src.mjs                 # Source hygiene auditor
├── src/
│   ├── components/
│   │   ├── Blog/                     # CustomBlogList (tag chips, search & reading-time filter)
│   │   ├── BlogPokemonGame/          # Interactive game mechanics demos
│   │   ├── Books/                    # BooksAlreadyRead (94) & BooksToRead (106)
│   │   ├── CustomFooter/             # Footer, social links, Polymarket & TradingView tapes
│   │   ├── DesignSystem/             # Button, Card, Divider, Heading, Indicator, StatBlock, Tag
│   │   ├── General/                  # Shared list views, modals & utilities
│   │   ├── Intelligence/             # D3.js v7 Second Brain (GraphCanvas, GraphContainer, GraphControls)
│   │   ├── Media/                    # Interviews, Podcasts, Webinars, Product Videos, News Coverage
│   │   ├── PokemonGame/              # HTML5 Canvas + Web Audio API arcade mini-game
│   │   ├── PolymarketTape/           # Live Polymarket odds gauge tape
│   │   ├── Resume/                   # Experience, Education, Articles & Courses views
│   │   ├── Terminal/                 # Zoro Ollama RAG terminal UI & citations
│   │   ├── home/                     # WhoAmI, Beliefs, LatestPosts, Journey, OutsideWork, TravelMap
│   │   ├── LanguageSwitcher.tsx      # 6-language switcher (EN, AR RTL, FR, ES, DE, ZH-CN)
│   │   └── SearchModal.tsx           # Client-side Ctrl+K / Cmd+K instant search
│   ├── i18n/                         # I18nContext & locale dictionaries (en, ar, fr, es, de, zh-CN)
│   ├── pages/                        # App routes (index, Blog*, DocsPage, intelligence, chat, mcp, cli, game, privacy, etc.)
│   ├── shims/                        # Lightweight Layout, Head, Link & router helpers
│   ├── App.tsx                       # React Router v7 route definitions
│   └── main.tsx                      # React 19 application entry point
├── static/
│   ├── .well-known/                  # mcp.json & agent-card.json discovery manifests
│   ├── cli/                          # khalidnaami.mjs, install.sh, install.ps1 & SKILL.md
│   ├── mcp/                          # khalidnaami-mcp.mjs, SKILL.md & generated data/*.json
│   ├── img/                          # Images, diagrams, banners & assets
│   ├── audio/                        # Audio assets & game sound effects
│   ├── graph-data.json               # Generated article feed used by /intelligence/ & /chat/
│   ├── llms.txt                      # Root AI crawler context file
│   └── robots.txt                    # Crawler directives & sitemap index pointer
├── tests/
│   ├── mcp.test.mjs                  # Automated MCP Code-Mode test suite
│   └── cli.test.mjs                  # Automated CLI command & output test suite
├── index.html                        # Root HTML shell with Organization/Person JSON-LD
├── vite.config.ts                    # Vite 8 + Tailwind v4 + Rolldown chunk-splitting config
└── package.json                      # Scripts & dependencies (v8.0.0)
```

---

## 📖 Local Development & Build Guide

### Prerequisites
- **Node.js**: `>= 20` (Node `24` used in GitHub Actions)
- **Package Manager**: `npm`
- **Ollama** *(Optional — only required for local browser RAG chat on `/chat/`)*

### 1. Clone & Install

```bash
git clone https://github.com/khalid-naami/khalid-naami.github.io.git
cd khalid-naami.github.io

npm ci
```

### 2. Run Locally

```bash
npm run dev
```
Builds Markdown and MCP data, then starts the Vite 8 dev server at `http://localhost:5173` with instant HMR and KaTeX math rendering.

### 3. Production Build & Tests

```bash
# Full 4-stage production build → dist/
npm run build

# Run MCP and CLI automated tests
npm run test:mcp
npm run test:cli

# Preview production dist/ locally
npm run preview
```

### 4. Using the Local Ollama Chat (`/chat/`)

To query the research archive locally with **Ollama**:

```bash
# 1. Pull a chat model and an embedding model
ollama pull llama3.2:3b
ollama pull nomic-embed-text

# 2. Allow browser CORS access to local Ollama
# macOS / Linux:
OLLAMA_ORIGINS="https://khalidnaami.com,http://localhost:5173" ollama serve

# Windows (PowerShell as Administrator):
setx OLLAMA_ORIGINS "https://khalidnaami.com,http://localhost:5173" /m
```
Then open [`/chat/`](https://khalidnaami.com/chat/), click **"Index my blog"**, and query any topic across the archive.

---

## 📬 Connect

- **Personal Website**: [https://khalidnaami.com/](https://khalidnaami.com/)
- **X (Twitter)**: [@khalidnaami0](https://x.com/khalidnaami0)
- **LinkedIn**: [linkedin.com/in/khalid-naami](https://www.linkedin.com/in/khalid-naami/)
- **YouTube**: [youtube.com/@khalid-naami](https://www.youtube.com/@khalid-naami)
- **Instagram**: [@khalid.naami](https://www.instagram.com/khalid.naami/)
- **TikTok**: [@khalidnaami7](https://www.tiktok.com/@khalidnaami7)
- **Facebook**: [facebook.com/khalid.naami](https://www.facebook.com/khalid.naami)
- **Hugging Face**: [huggingface.co/khalidnaami](https://huggingface.co/khalidnaami)
- **KRONVEX**: [kronvex.org](https://kronvex.org) · [LinkedIn](https://www.linkedin.com/company/kronvex-org/) · [research@kronvex.org](mailto:research@kronvex.org) · [GitHub](https://github.com/KRONVEX)
- **MCP Marketplace**: [lobehub.com/mcp/khalid-naami-khalidnaami-mcp](https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp)
- **GitHub**: [github.com/khalid-naami](https://github.com/khalid-naami)
- **Schedule a Call**: [cal.com/khnaami](https://cal.com/khnaami)
- **Email**: [research@khalidnaami.com](mailto:research@khalidnaami.com)

---

<p align="center">
  <sub>Copyright © 2026 <b>Khalid Naami</b> | Personal Website &amp; Research Archive.</sub>
</p>
