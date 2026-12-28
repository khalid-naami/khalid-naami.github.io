import React from "react";
import ExperienceList from "../General/ExperienceList";

const data = [
	{
		company: "KRONVEX",
		title: "Founder & CEO",
		link: "https://kronvex.org",
		daterange: "2026 - Present",
		summary: `
- Founded **KRONVEX** ([kronvex.org](https://kronvex.org)), the parent deep-tech company building cross-platform apps, market intelligence, and mission-critical AI to solve complex real-world problems.
- Architected KRONVEX's flagship commercial product, **Dashboard Options v3** (\`dashboardoptions.com\` — domain reserved; 32/32 modules built complete locally, pending cloud launch) — a 32-module institutional options & quantitative SaaS terminal built in **Rust 1.90, Go 1.26, and React 19** featuring US & Crypto Dealer GEX, 3D GEX/IV surfaces, Middle East geopolitical contagion mapping, zero-LLM-cost deterministic **Mr. Shark AI**, Code-Mode MCP (\`-98.6%\` tokens), and 6-language RTL support.
- Leading KRONVEX's three core pillars: **Cross-Platform Apps** (Kronvex Pulse Desktop, Kronvex Sentinel Mobile, Kronvex AI Runner), **Market Intelligence** (Dashboard Options v3, quantitative pipelines, volatility surfaces, macro signals), and **Mission-Critical AI** (local-first WebGPU/ONNX & GGUF models, verified agents, 12 published AI Skills).
- Shipping open-source developer infrastructure: the official Code-Mode **KRONVEX MCP Server** (\`mcp.kronvex.org\`), zero-dependency **KRONVEX OS CLI**, public **OpenAPI 3.1 REST API** (\`api.kronvex.org\`), **KRONVEX AI for Beginners**, and 7 production Golden Templates.
		`,
	},
	{
		company: "Remote Canadian University",
		title: "Big Data & Financial Analytics Specialization",
		link: "#",
		daterange: "September 2024 - Present",
		summary: `
- Pursuing an advanced academic specialization in **Big Data Science**, focused on optimizing large-scale datasets within the **Medical** and **Quantitative Finance** domains.
- Developing expertise in **Supervised Learning** frameworks, specializing in predictive modeling and pattern recognition for complex market data.
- Actively engaged in high-level data auditing and session analysis, translating theoretical coursework into practical, high-precision evaluation models.
- Consistently demonstrating academic excellence through rigorous examination-based assessments and practical lab-based certifications.
		`,
	},
	{
		company: "Open-Source & Digital Solutions",
		title: "Quant & Full-Stack Systems Architect",
		link: "#",
		daterange: "September 2025 - Present",
		summary: `
- **Multi-Disciplinary & Cross-Domain Architecture:** Designing and engineering scalable web platforms and custom analytical projects across any data domain—including **financial, medical, macroeconomic, and enterprise datasets**—by integrating **Python** (**Pandas, NumPy, SciPy, Polars, Numba, Plotly, Streamlit**) with **JavaScript/TypeScript** (**React.js, D3.js, Recharts, Node.js**).
- **Quantitative Synthesis & Open-Source Leadership:** Bridging **Global Macroeconomic analysis** and software engineering to build transparent, institutional-grade tools and interactive data visualizations (**D3.js, Recharts, Plotly**) for the global community.
- **Performance & Workflow Automation:** Accelerating load speeds (**Lazy Loading**, responsive architecture) and building automated pipelines for content generation, media optimization, search indexing, and structured data feeds (**RSS, Sitemaps, JSON**).
- **Web Security & System Integrity:** Enforcing modern web security standards and UI hardening (**XSS Protection, Subresource Integrity [SRI], Input Validation**) to ensure platform stability, privacy, and data reliability.
		`,
	},
	{
		company: "Financial Engineering Mentorship",
		title: "Quantitative Finance Mentor",
		link: "#",
		daterange: "2026 - Present",
		summary: `
- **Expert Mentorship:** Leveraging deep scientific market experience to train the next generation of quantitative traders and financial engineers in mastering complex derivatives.
- **Curriculum Development:** Designed and delivered specialized training on **The Greeks** (risk metrics), Python for Finance, and the most powerful analytical libraries (e.g., Pandas, NumPy, Scipy).
- **Practical Application:** Empowering students with the tools to bridge the gap between financial theory and algorithmic execution through high-fidelity modeling and backtesting.
- **Knowledge Synthesis:** Translating years of market exposure into structured educational masterclasses focused on volatility surfaces and strategic options management.
		`,
	},
];

export default function ResumeExperience() {
	return <ExperienceList experience={data} />;
}
