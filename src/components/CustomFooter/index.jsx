import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import TickerTape from '../TickerTape';
import PolymarketTape from '../PolymarketTape';
import { useI18n } from '../../i18n/I18nContext';

// Suppress TradingView cross-origin errors during development across the whole site
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  window.addEventListener(
    'error',
    (evt) => {
      if (evt.message === 'Script error.') {
        evt.preventDefault();
        evt.stopImmediatePropagation();
        return false;
      }
    },
    true,
  );

  const style = document.createElement('style');
  style.textContent = '#webpack-dev-server-client-overlay { display: none !important; }';
  document.head.appendChild(style);
}

const FOOTER_COLUMNS = [
  [
    {
      headingKey: 'writing',
      links: [
        { labelKey: 'blogArticles', to: '/blog/' },
        { labelKey: 'blogTags', to: '/blog/tags/' },
        { labelKey: 'authors', to: '/blog/authors/' },
        { labelKey: 'newsletter', href: 'https://x.com/khalidnaami0', external: true },
      ],
    },
    {
      headingKey: 'reading',
      links: [
        { labelKey: 'booksToRead', to: '/books/to-read/' },
        { labelKey: 'booksAlreadyRead', to: '/books/already-read/' },
      ],
    },
  ],
  [
    {
      headingKey: 'interactiveLab',
      links: [
        { labelKey: 'intelligenceGraph', to: '/intelligence/' },
        { labelKey: 'zoroAiChat', to: '/chat/' },
        { labelKey: 'interactiveGame', to: '/game/' },
      ],
    },
    {
      headingKey: 'feedsAgents',
      links: [
        { labelKey: 'mcpServer', to: '/mcp/' },
        { labelKey: 'terminalCli', to: '/cli/' },
        { labelKey: 'rssFeed', href: '/blog/rss.xml', external: true },
        { labelKey: 'agentDiscovery', href: '/llms.txt', external: true },
        { labelKey: 'agentGuide', href: '/AGENTS.md', external: true },
      ],
    },
  ],
  [
    {
      headingKey: 'resume',
      links: [
        { labelKey: 'experience', to: '/resume/experience/' },
        { labelKey: 'education', to: '/resume/education/' },
        { labelKey: 'publishedArticles', to: '/resume/articles/' },
      ],
    },
    {
      headingKey: 'media',
      links: [
        { labelKey: 'interviews', to: '/media/interviews/' },
        { labelKey: 'newsMentions', to: '/media/news-mentions/' },
        { labelKey: 'podcasts', to: '/media/podcasts/' },
        { labelKey: 'webinars', to: '/media/webinars/' },
      ],
    },
  ],
  [
    {
      headingKey: 'khalidNaami',
      links: [
        { labelKey: 'aboutMe', to: '/about/' },
        { labelKey: 'contact', to: '/contact/' },
        { labelKey: 'bookCall', href: 'https://cal.com/khnaami', external: true },
        { labelKey: 'kronvex', href: 'https://kronvex.org', external: true },
        { labelKey: 'githubProfile', href: 'https://github.com/khalid-naami', external: true },
      ],
    },
    {
      headingKey: 'legalTrust',
      links: [
        { labelKey: 'privacyPolicy', to: '/privacy/' },
        { labelKey: 'termsOfService', to: '/terms/' },
        { labelKey: 'disclaimer', to: '/disclaimer/' },
      ],
    },
  ],
];

const linkClass =
  'footer__link-item inline-flex items-center gap-1.5 text-sm font-normal text-black dark:text-white !no-underline hover:text-[var(--ifm-color-primary)] transition-colors duration-200';

export default function CustomFooter() {
  const location = useLocation();
  const { t } = useI18n();
  const pagesToHideTapes = ['/intelligence', '/blog', '/chat'];

  const shouldShowTapes = !pagesToHideTapes.some((page) =>
    location.pathname.startsWith(page),
  );

  return (
    <div className="mt-4">
      {shouldShowTapes && (
        <aside aria-label="Live market tickers" dir="ltr" style={{ minHeight: '116px' }}>
          <PolymarketTape />
          <TickerTape />
        </aside>
      )}
      <footer className="bg-white dark:bg-black text-black dark:text-white pt-12 pb-10 border-t border-[var(--border-primary)]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          {/* Structured 4-Column Directory */}
          <nav
            aria-label="Footer directory"
            className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 text-start"
          >
            {FOOTER_COLUMNS.map((column, colIdx) => (
              <div key={colIdx} className="space-y-8">
                {column.map((group) => (
                  <div key={group.headingKey}>
                    <h2
                      className="text-xs font-bold uppercase tracking-[0.14em] text-black dark:text-white mb-4"
                      style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '1rem' }}
                    >
                      {t.footer.groups[group.headingKey]}
                    </h2>
                    <ul className="list-none p-0 m-0 space-y-2.5" style={{ listStyle: 'none', paddingInlineStart: 0 }}>
                      {group.links.map((item) => (
                        <li key={item.labelKey}>
                          {item.to ? (
                            <Link to={item.to} className={linkClass}>
                              {t.footer.links[item.labelKey]}
                            </Link>
                          ) : (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={linkClass}
                            >
                              <span>{t.footer.links[item.labelKey]}</span>
                              {item.external && (
                                <ExternalLink size={12} aria-hidden="true" className="opacity-70 shrink-0" />
                              )}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </nav>

          {/* Centered Social Media Section */}
          <div className="mt-14 pb-10 text-center">
            <p className="m-0 mb-5 text-xl font-bold tracking-tight text-black dark:text-white">
              {t.footer.stayInTouch}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {/* Personal X */}
              <a
                href="https://x.com/khalidnaami0"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="X (Twitter)"
                aria-label="Follow Khalid Naami on X"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span className="sr-only">Follow Khalid Naami on X</span>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/in/khalid-naami/"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="LinkedIn"
                aria-label="Connect with Khalid Naami on LinkedIn"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                <span className="sr-only">Connect with Khalid Naami on LinkedIn</span>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@khalid-naami"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="YouTube"
                aria-label="Subscribe to Khalid Naami on YouTube"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span className="sr-only">Subscribe to Khalid Naami on YouTube</span>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/khalid.naami/"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="Instagram"
                aria-label="Follow Khalid Naami on Instagram"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                <span className="sr-only">Follow Khalid Naami on Instagram</span>
              </a>

              {/* TikTok */}
              <a
                href="https://www.tiktok.com/@khalidnaami7"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="TikTok"
                aria-label="Follow Khalid Naami on TikTok"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                <span className="sr-only">Follow Khalid Naami on TikTok</span>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/khalid.naami"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="Facebook"
                aria-label="Follow Khalid Naami on Facebook"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span className="sr-only">Follow Khalid Naami on Facebook</span>
              </a>

              {/* KRONVEX */}
              <a
                href="https://kronvex.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="KRONVEX"
                aria-label="KRONVEX — company founded by Khalid Naami"
              >
                <img
                  src="/img/kronvex-logo.webp"
                  alt="KRONVEX Logo"
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded object-contain"
                />
                <span className="sr-only">KRONVEX — company founded by Khalid Naami</span>
              </a>

              {/* GitHub */}
              <a
                href="https://github.com/khalid-naami"
                target="_blank"
                rel="me noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="GitHub"
                aria-label="Khalid Naami on GitHub"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                <span className="sr-only">Khalid Naami on GitHub</span>
              </a>

              {/* Hugging Face */}
              <a
                href="https://huggingface.co/khalidnaami"
                target="_blank"
                rel="me noopener noreferrer"
                style={{ color: '#FF9D00' }}
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="Hugging Face"
                aria-label="Khalid Naami on Hugging Face"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 2.02.6 3.9 1.63 5.47-.14-.88.06-1.8.65-2.46.46-.51 1.14-.72 1.78-.54.37.1.68.32.92.61.21-.31.54-.54.93-.61.62-.12 1.24.16 1.59.68.29.43.36.97.23 1.48a6.94 6.94 0 0 0 4.54 0 1.84 1.84 0 0 1 .23-1.48c.35-.52.97-.8 1.59-.68.39.07.72.3.93.61.24-.29.55-.51.92-.61.64-.18 1.32.03 1.78.54.59.66.79 1.58.65 2.46A9.953 9.953 0 0 0 22 12c0-5.523-4.477-10-10-10zM8.5 9.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm7 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 15.75c-1.52 0-2.82-.85-3.36-2.08a.5.5 0 0 1 .46-.7h5.8a.5.5 0 0 1 .46.7c-.54 1.23-1.84 2.08-3.36 2.08zM6.1 15.5c-.46-.1-.93.14-1.12.57-.26.59-.08 1.51.49 2.36.68 1.01 1.77 1.77 2.86 1.98.62.12 1.19-.21 1.32-.77.15-.63-.15-1.48-.65-2.05.4-.15.65-.56.57-.99a.86.86 0 0 0-.84-.7c-.38 0-.7.24-.81.58a.96.96 0 0 0-.96-.67.92.92 0 0 0-.47.13c-.05-.21-.2-.39-.39-.44zm11.8 0c-.19.05-.34.23-.39.44a.92.92 0 0 0-.47-.13.96.96 0 0 0-.96.67.85.85 0 0 0-.81-.58.86.86 0 0 0-.84.7c-.08.43.17.84.57.99-.5.57-.8 1.42-.65 2.05.13.56.7.89 1.32.77 1.09-.21 2.18-.97 2.86-1.98.57-.85.75-1.77.49-2.36-.19-.43-.66-.67-1.12-.57z" />
                </svg>
                <span className="sr-only">Khalid Naami on Hugging Face</span>
              </a>

              {/* Streamlit */}
              <a
                href="https://share.streamlit.io/user/khalidnaami3-wq"
                target="_blank"
                rel="me noopener noreferrer"
                style={{ color: '#ff4b4b' }}
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="Streamlit"
                aria-label="Khalid Naami on Streamlit"
              >
                <svg width="24" height="24" viewBox="0 0 128 128" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M 63.992579,72.521325 41.553732,60.660321 2.6034211,40.074058 c -0.035557,-0.03555 -0.1066637,-0.03555 -0.1422174,-0.03555 -1.4221913,-0.675528 -2.87993927,0.746641 -2.3466152,2.168863 l 19.8466965,50.619383 0.0035,0.0109 c 0.02134,0.04994 0.03912,0.09944 0.06046,0.149334 0.814189,1.887956 2.591938,3.054 4.526143,3.512657 0.163538,0.03587 0.280527,0.06782 0.476917,0.107073 0.195451,0.04351 0.46881,0.10282 0.703471,0.120745 0.03912,0.0033 0.07467,0.0033 0.113789,0.0065 h 0.02846 c 0.02841,0.0044 0.05687,0.0044 0.08533,0.0076 h 0.03908 c 0.02491,0.0033 0.05333,0.0033 0.07824,0.0033 h 0.04621 c 0.02846,0.0044 0.05687,0.0044 0.08533,0.0044 v 0 c 25.135232,2.740415 50.493562,2.740415 75.628755,0 v 0 c 0.30207,0 0.59732,-0.0145 0.88147,-0.04263 0.0926,-0.0109 0.18133,-0.02137 0.27051,-0.03195 0.0107,-0.0044 0.0247,-0.0044 0.0354,-0.0076 0.0606,-0.0076 0.12074,-0.01788 0.18133,-0.02857 0.0887,-0.0109 0.17791,-0.02813 0.26666,-0.04612 0.17791,-0.03925 0.25855,-0.06738 0.50004,-0.1506 0.24106,-0.08276 0.64169,-0.22784 0.89214,-0.348585 0.25087,-0.120746 0.42452,-0.236792 0.63444,-0.368201 0.2594,-0.163837 0.50644,-0.331086 0.75689,-0.518812 0.10794,-0.08276 0.18175,-0.135683 0.25983,-0.210351 l -0.0427,-0.02475 z" />
                  <path d="m 125.44606,40.07457 h -0.0354 L 86.445785,60.660834 108.10586,92.919776 127.90272,42.207855 v -0.07109 c 0.49791,-1.493346 -1.0308,-2.844391 -2.45668,-2.062205" />
                  <path d="m 66.069117,30.286053 c -0.995816,-1.454191 -3.164512,-1.454191 -4.124488,0 L 41.553817,60.660572 63.992579,72.521761 106.51616,94.995458 c 0.26709,-0.261532 0.48127,-0.516249 0.7074,-0.785468 0.31999,-0.394664 0.61865,-0.817481 0.8819,-1.290639 L 86.445379,60.660572 Z" />
                </svg>
                <span className="sr-only">Khalid Naami on Streamlit</span>
              </a>

              {/* RSS */}
              <a
                href="/blog/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#ee802f' }}
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="RSS Feed"
                aria-label="Blog RSS Feed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.18 15.64a2.18 2.18 0 1 1-2.18 2.18 2.18 2.18 0 0 1 2.18-2.18zM3.6 11.23a8.17 8.17 0 0 1 7.17 7.17h-2.4a4.77 4.77 0 0 0-4.77-4.77zm0-4.4a12.57 12.57 0 0 1 11.57 11.57h-2.4a10.17 10.17 0 0 0-9.17-9.17z" />
                </svg>
                <span className="sr-only">Blog RSS Feed</span>
              </a>

              {/* Cal.com */}
              <a
                href="https://cal.com/khnaami"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black dark:text-white hover:opacity-80 hover:scale-110 transition-transform duration-200"
                title="Book a Call"
                aria-label="Book a meeting with Khalid Naami"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" />
                </svg>
                <span className="sr-only">Book a meeting with Khalid Naami</span>
              </a>
            </div>
          </div>
        </div>

        {/* Full-Width Divider & Centered Copyright */}
        <div className="border-t border-[var(--border-primary)] pt-6 px-6 text-center">
          <p className="m-0 text-sm font-mono text-black dark:text-white">
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}
