import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Moon,
  Sun,
  X,
  ExternalLink,
  BookOpen,
  PlayCircle,
  FileText,
  Gamepad2,
  PenLine,
  Network,
  MessageSquare,
  Mail,
  Search,
} from 'lucide-react';
import { useColorMode } from './themeCommon';
import { useI18n } from '../i18n/I18nContext';
import CustomFooter from '../components/CustomFooter';
import SearchModal from '../components/SearchModal';
import LanguageSwitcher from '../components/LanguageSwitcher';

interface LayoutProps {
  title?: string;
  description?: string;
  noFooter?: boolean;
  children: React.ReactNode;
}

const LEFT_NAV = [
  { key: 'books' as const, to: '/books/to-read/', match: '/books', Icon: BookOpen },
  { key: 'media' as const, to: '/media/interviews/', match: '/media', Icon: PlayCircle },
  { key: 'resume' as const, to: '/resume/experience/', match: '/resume', Icon: FileText },
  { key: 'game' as const, to: '/game/', match: '/game', Icon: Gamepad2 },
];

const CENTER_NAV = { key: 'blog' as const, to: '/blog/', match: '/blog', Icon: PenLine };

const RIGHT_NAV = [
  { key: 'intelligence' as const, to: '/intelligence/', match: '/intelligence', Icon: Network },
  { key: 'chat' as const, to: '/chat/', match: '/chat', Icon: MessageSquare },
];

export default function Layout({ title, description, noFooter = false, children }: LayoutProps) {
  const { colorMode, toggleColorMode } = useColorMode();
  const { t } = useI18n();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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
    setSearchOpen(false);
    window.scrollTo(0, 0);
    const normPath = location.pathname === '/' ? '/' : `${location.pathname.replace(/\/+$/, '')}/`;
    const canonicalHref = `https://khalidnaami.com${normPath}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        !!target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (match: string) =>
    location.pathname === match || location.pathname.startsWith(`${match}/`);

  const CenterIcon = CENTER_NAV.Icon;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-primary)] text-[var(--text-primary)]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 h-[60px] border-b border-[var(--border-primary)] bg-white dark:bg-black text-black dark:text-white">
        <div className="navbar__inner relative w-full h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand + Left Nav */}
          <div className="flex items-center gap-4 xl:gap-6">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 rounded text-black dark:text-white hover:opacity-80 bg-transparent border-0 cursor-pointer"
              aria-label={t.nav.toggleMenu}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link
              to="/"
              className="navbar__brand flex items-center gap-2.5 !no-underline text-black dark:text-white font-bold tracking-wider text-sm"
            >
              <img
                src="/img/zoro-internal.webp"
                alt="Zoro Logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded object-cover"
              />
              <span className="navbar__title text-black dark:text-white">Khalid Naami</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5" aria-label="Main navigation">
              {LEFT_NAV.map(({ key, to, match, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`navbar__item inline-flex items-center gap-1.5 text-sm font-medium !no-underline transition-colors ${
                    isActive(match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold'
                      : 'text-black dark:text-white hover:text-[var(--ifm-color-primary)]'
                  }`}
                >
                  <Icon size={15} aria-hidden="true" className="shrink-0" />
                  <span>{t.nav[key]}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Nav: Blog (exact original centered layout on desktop) */}
          <Link
            to={CENTER_NAV.to}
            className={`navbar__item navbar__center-item hidden lg:inline-flex items-center gap-1.5 text-sm font-medium !no-underline transition-colors ${
              isActive(CENTER_NAV.match)
                ? 'text-[var(--ifm-color-primary)] font-semibold'
                : 'text-black dark:text-white hover:text-[var(--ifm-color-primary)]'
            }`}
          >
            <CenterIcon size={15} aria-hidden="true" className="shrink-0" />
            <span>{t.nav[CENTER_NAV.key]}</span>
          </Link>

          {/* Right Nav + Search Icon + Language Switcher + Theme Toggle */}
          <div className="flex items-center gap-4">
            <nav className="hidden lg:flex items-center gap-5" aria-label="Secondary navigation">
              {RIGHT_NAV.map(({ key, to, match, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`navbar__item inline-flex items-center gap-1.5 text-sm font-medium !no-underline transition-colors ${
                    isActive(match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold'
                      : 'text-black dark:text-white hover:text-[var(--ifm-color-primary)]'
                  }`}
                >
                  <Icon size={15} aria-hidden="true" className="shrink-0" />
                  <span>{t.nav[key]}</span>
                </Link>
              ))}
              <a
                href="https://x.com/khalidnaami0"
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__item navbar-newsletter-link inline-flex items-center gap-1.5 text-sm font-medium !no-underline text-black dark:text-white hover:text-[var(--ifm-color-primary)]"
              >
                <Mail size={15} aria-hidden="true" className="shrink-0" />
                <span>{t.nav.newsletter}</span>
                <ExternalLink size={12} aria-hidden="true" className="opacity-70 shrink-0" />
              </a>
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-black dark:text-white hover:text-sky-700 dark:hover:text-sky-300 transition cursor-pointer"
                aria-label={t.nav.search}
                title={t.nav.searchTitle}
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>

              <LanguageSwitcher />

              <button
                type="button"
                onClick={toggleColorMode}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-black dark:text-white transition cursor-pointer"
                aria-label={colorMode === 'dark' ? t.nav.lightMode : t.nav.darkMode}
                title={colorMode === 'dark' ? t.nav.lightMode : t.nav.darkMode}
              >
                {colorMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-[var(--border-primary)] bg-white dark:bg-black px-4 py-4 shadow-lg">
            <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
              {[...LEFT_NAV, CENTER_NAV, ...RIGHT_NAV].map(({ key, to, match, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`navbar__item inline-flex items-center gap-2.5 text-sm py-2 px-2.5 rounded !no-underline ${
                    isActive(match)
                      ? 'text-[var(--ifm-color-primary)] font-semibold bg-black/5 dark:bg-white/10'
                      : 'text-black dark:text-white'
                  }`}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  <span>{t.nav[key]}</span>
                </Link>
              ))}
              <a
                href="https://x.com/khalidnaami0"
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__item text-sm py-2 px-2.5 inline-flex items-center gap-2.5 text-black dark:text-white !no-underline"
              >
                <Mail size={16} aria-hidden="true" className="shrink-0" />
                <span>{t.nav.newsletter}</span>
                <ExternalLink size={12} aria-hidden="true" className="opacity-70 shrink-0" />
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Independent Client-Side Search Modal (not a route, never indexed) */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Page Body */}
      <div className="flex-1 w-full">{children}</div>

      {/* Footer */}
      {!noFooter && <CustomFooter />}
    </div>
  );
}
