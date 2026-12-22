import React from 'react';

const journeyData = [
  {
    year: 2009,
    icon: "",
    description: <>Since moving from the city of Laayoune, I have settled in Rabat, the capital.</>
  },
  {
    year: 2022,
    icon: "🧠",
    description: <>Ever since modern artificial intelligence emerged, I have been deeply focused on it—it has elevated software engineering to another dimension.</>
  },
  {
    year: 2023,
    icon: "🎓",
    description: <>Completed my studies in Business Administration and Global Macroeconomics while learning Python and JavaScript.</>
  },
  {
    year: 2023,
    icon: "🤝",
    description: <>Connected with practitioners from JPM and CBOE and learned deeply about market microstructure and derivatives.</>
  },
  {
    year: 2023,
    icon: "🚀",
    description: <>Started shipping quantitative applications, including <a href="https://seasonality-data.streamlit.app/" target="_blank" rel="noopener noreferrer">Seasonality-data</a> for analyzing historical price seasonality.</>
  },
  {
    year: 2024,
    icon: "💻",
    description: <>Studied data science and software engineering remotely through American and Canadian technology institutes.</>
  },
  {
    year: 2024,
    icon: "🐙",
    description: <>Published <a href="https://github.com/khalid-naami/black-scholes-option" target="_blank" rel="noopener noreferrer">black-scholes-option</a> on GitHub to model and explain Options Greeks.</>
  },
  {
    year: 2024,
    icon: "📊",
    description: <>Bootstrapped my entire quantitative and software engineering work independently from personal savings.</>
  },
  {
    year: 2025,
    icon: "🌐",
    description: <>Released <a href="https://github.com/khalid-naami/Financial-Dashboard" target="_blank" rel="noopener noreferrer">Financial-Dashboard</a>, unifying multiple investment analytics apps into one open-source workspace.</>
  },
  {
    year: 2026,
    icon: "🚀",
    description: <>Founded <a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">KRONVEX</a> (<a href="https://github.com/KRONVEX" target="_blank" rel="noopener noreferrer">GitHub</a>) — building cross-platform apps, market intelligence, local-first WebGPU/GGUF AI models, AI Skills, MCP server, CLI, and Open API.</>
  },
  {
    year: 2026,
    icon: "📚",
    description: <>Continuously studying, building, and shipping open-source AI and quantitative systems with zero bloat.</>
  },
];

const Timeline = () => {
  return (
    <ul className="mt-4 text-left pr-2 list-none">
      {journeyData.map((item, index) => (
        <li key={`${item.year}-${index}`} className="mb-4">
          <strong>{item.year}</strong> {item.icon} {item.description}
        </li>
      ))}
    </ul>
  );
};

export default Timeline;
