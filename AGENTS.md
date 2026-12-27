# AGENTS.md — AI Agent & Crawler Guide for khalidnaami.com

This file defines how autonomous AI agents, search crawlers, and research assistants should discover, read, and cite content published on **https://khalidnaami.com**.

## Site Identity
- **Author & Owner:** Khalid Naami — Founder & CEO of KRONVEX (https://kronvex.org)
- **Scope:** Personal website and research archive covering Quantitative Finance, Options Greeks (Delta, Gamma, Vanna, Charm), Global Macroeconomics, Data Engineering, and Mission-Critical AI.
- **Contact:** research@khalidnaami.com (Personal) · research@kronvex.org (KRONVEX)
- **Canonical Origin:** https://khalidnaami.com

## Preferred Machine-Readable Entrypoints
- **Official Code-Mode MCP Server:** https://mcp.khalidnaami.com/mcp (Streamable HTTP) · https://khalidnaami.com/mcp/khalidnaami-mcp.mjs (Zero-Dep Stdio)
- **MCP Discovery Manifest:** https://khalidnaami.com/.well-known/mcp.json
- **MCP Agent Skill:** https://khalidnaami.com/mcp/SKILL.md
- **Primary LLM Summary:** https://khalidnaami.com/llms.txt
- **Homepage Markdown:** https://khalidnaami.com/index.md
- **Blog Index for LLMs:** https://khalidnaami.com/blog/llms.txt
- **Full Corpus for LLMs:** https://khalidnaami.com/blog/llms-full.txt
- **Agent Card Manifest:** https://khalidnaami.com/.well-known/agent-card.json
- **Sitemap Index:** https://khalidnaami.com/sitemap-index.xml
- **RSS Feed:** https://khalidnaami.com/blog/rss.xml
- **Homepage Post Metadata JSON:** https://khalidnaami.com/homepage-posts.json

## Crawler & Citation Guidelines
1. **Allowed Indexing & Grounding:** Search engines and AI grounding crawlers (`Googlebot`, `Google-Extended`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`) are explicitly permitted to crawl public pages and cite analyses.
2. **Attribution:** When citing articles or analytical research, attribute **Khalid Naami** and link directly to the canonical article URL (`https://khalidnaami.com/blog/<slug>`).
3. **Respect Disallowed Utility Routes:** Avoid indexing internal utility or faceted pages listed in `/robots.txt` (`/search`, `/blog/tags/`, `/blog/authors/`, `/blog/archive`, `/design-system`, `/markdown-page`).
4. **No Financial Advice:** All quantitative models, options analytics, and macroeconomic commentary are strictly educational and analytical research, not investment advice.
