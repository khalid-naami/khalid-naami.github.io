import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X, ExternalLink } from 'lucide-react';
import { useColorMode } from './themeCommon';
import CustomFooter from '../components/CustomFooter';

interface LayoutProps {
  title?: string;
  description?: string;
  noFooter?: boolean;
  children: React.ReactNode;
}

const LEFT_NAV = [
  { label: 'Books', to: '/books/to-read', match: '/books' },
  { label: 'Media', to: '/media/interviews', match: '/media' },
  { label: 'Resume', to: '/resume/experience', match: '/resume' },
  { label: 'Blog', to: '/blog', match: '/blog' },
];

const RIGHT_NAV = [
  { label: 'Intelligence', to: '/intelligence', match: '/intelligence' },
  { label: 'Chat', to: '/chat', match: '/chat' },
];

export default function Layout({ title, description, noFooter = false, children }: LayoutProps) {
  const { colorMode, toggleColorMode } = useColorMode();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (title) {
      document.title = title.includes('Khalid Naami') ? title : `${title} | Khalid Naami`;
    }
    if (description) {
      let el = document.querySelector('meta[name="description"]');
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', 'description');
        document.head.appendChild(el);
      }
      el.setAttribute('content', description);
    }
  }, [title, description]);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isActive = (match: string) =>
    location.pathname === match || location.pathname.startsWith(`${match}/`);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-primary)] text-[var(--text-primary)]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 h-[60px] border-b border-[var(--border-primary)] bg-[var(--ifm-navbar-background-color)] backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Brand + Left Nav */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-1.5 rounded text-[var(--text-primary)] hover:opacity-80 bg-transparent border-0 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link
              to="/"
              className="navbar__brand flex items-center gap-2.5 no-underline text-[var(--text-primary)] font-bold tracking-wider uppercase text-sm"
            >
              <img
                src="/img/zoro-internal.webp"
                alt="Zoro Logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded object-cover"
              />
              <span className="navbar__title">Khalid Naami</span>
            </Link>

            <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
              {LEFT_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`navbar__item text-sm font-medium no-underline transition-colors ${
                    isActive(item.match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold'
                      : 'text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Nav + Theme Toggle */}
          <div className="flex items-center gap-5">
            <nav className="hidden md:flex items-center gap-5" aria-label="Secondary navigation">
              {RIGHT_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`navbar__item text-sm font-medium no-underline transition-colors ${
                    isActive(item.match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold'
                      : 'text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="https://x.com/khalidnaami0"
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__item navbar-newsletter-link inline-flex items-center gap-1 text-sm font-medium no-underline text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)]"
              >
                Newsletter
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={toggleColorMode}
              className="p-2 rounded-lg text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors bg-transparent border-0 cursor-pointer"
              aria-label={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
            >
              {colorMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-b border-[var(--border-primary)] bg-[var(--ifm-navbar-background-color)] px-4 py-4 shadow-lg">
            <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
              {[...LEFT_NAV, ...RIGHT_NAV].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`navbar__item text-sm py-1.5 px-2 rounded no-underline ${
                    isActive(item.match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold bg-black/5 dark:bg-white/5'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="https://x.com/khalidnaami0"
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__item text-sm py-1.5 px-2 inline-flex items-center gap-1.5 text-[var(--text-primary)] no-underline"
              >
                Newsletter <ExternalLink size={13} />
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Page Body */}
      <div className="flex-1 w-full">{children}</div>

      {/* Footer */}
      {!noFooter && <CustomFooter />}
    </div>
  );
}
