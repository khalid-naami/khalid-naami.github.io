import React from 'react';
import { useI18n } from '../i18n/I18nContext';

const Timeline = () => {
  const { t } = useI18n();
  const j = t.home.journey.items;

  const journeyData = [
    {
      year: 2009,
      icon: "",
      description: <>{j.y2009}</>
    },
    {
      year: 2022,
      icon: "🧠",
      description: <>{j.y2022}</>
    },
    {
      year: 2023,
      icon: "🎓",
      description: <>{j.y2023a}</>
    },
    {
      year: 2023,
      icon: "🤝",
      description: <>{j.y2023b}</>
    },
    {
      year: 2023,
      icon: "🚀",
      description: <>{j.y2023cBefore}{' '}<a href="https://seasonality-data.streamlit.app/" target="_blank" rel="noopener noreferrer">Seasonality-data</a>{' '}{j.y2023cAfter}</>
    },
    {
      year: 2024,
      icon: "💻",
      description: <>{j.y2024a}</>
    },
    {
      year: 2024,
      icon: "🐙",
      description: <>{j.y2024bBefore}{' '}<a href="https://github.com/khalid-naami/black-scholes-option" target="_blank" rel="noopener noreferrer">black-scholes-option</a>{' '}{j.y2024bAfter}</>
    },
    {
      year: 2024,
      icon: "📊",
      description: <>{j.y2024c}</>
    },
    {
      year: 2025,
      icon: "🌐",
      description: <>{j.y2025Before}{' '}<a href="https://github.com/khalid-naami/Financial-Dashboard" target="_blank" rel="noopener noreferrer">Financial-Dashboard</a>{j.y2025After}</>
    },
    {
      year: 2026,
      icon: "🚀",
      description: <>{j.y2026aBefore}{' '}<a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">KRONVEX</a> (<a href="https://github.com/KRONVEX" target="_blank" rel="noopener noreferrer">GitHub</a>) {j.y2026aAfter}</>
    },
    {
      year: 2026,
      icon: "📚",
      description: <>{j.y2026b}</>
    },
  ];

  return (
    <ul className="mt-4 text-start pe-2 list-none" style={{ listStyle: 'none', paddingInlineStart: 0 }}>
      {journeyData.map((item, index) => (
        <li key={`${item.year}-${index}`} className="mb-4">
          <strong>{item.year}</strong> {item.icon} {item.description}
        </li>
      ))}
    </ul>
  );
};

export default Timeline;
