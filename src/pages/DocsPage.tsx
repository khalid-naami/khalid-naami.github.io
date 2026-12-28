import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Layout from '@theme/Layout';
import { useI18n } from '../i18n/I18nContext';
import type { TranslationSchema } from '../i18n/types';

import BooksToRead from '../components/Books/BooksToRead';
import BooksAlreadyRead from '../components/Books/BooksAlreadyRead';
import MediaInterviews from '../components/Media/MediaInterviews';
import MediaNewsCoverage from '../components/Media/MediaNewsCoverage';
import MediaPodcasts from '../components/Media/MediaPodcasts';
import MediaProductVideos from '../components/Media/MediaProductVideos';
import MediaWebinars from '../components/Media/MediaWebinars';
import ResumeExperience from '../components/Resume/ResumeExperience';
import ResumeEducation from '../components/Resume/ResumeEducation';
import ResumeArticles from '../components/Resume/ResumeArticles';

interface DocItem {
  path: string;
  labelKey: keyof TranslationSchema['docs'];
  titleKey: keyof TranslationSchema['docs'];
  description: string;
  component: React.ReactNode;
}

const SECTIONS: Record<string, { headingKey: keyof TranslationSchema['docs']; items: DocItem[] }> = {
  books: {
    headingKey: 'booksHeading',
    items: [
      {
        path: '/books/to-read',
        labelKey: 'booksToRead',
        titleKey: 'booksToReadTitle',
        description: 'Books on Khalid Naami reading list covering quantitative finance, macroeconomics, and technology.',
        component: <BooksToRead />,
      },
      {
        path: '/books/already-read',
        labelKey: 'booksAlreadyRead',
        titleKey: 'booksAlreadyReadTitle',
        description: 'Books read by Khalid Naami across quantitative finance, AI, engineering, and strategy.',
        component: <BooksAlreadyRead />,
      },
    ],
  },
  media: {
    headingKey: 'mediaHeading',
    items: [
      {
        path: '/media/interviews',
        labelKey: 'interviews',
        titleKey: 'interviews',
        description: 'Interviews featuring Khalid Naami, Founder & CEO of KRONVEX.',
        component: <MediaInterviews />,
      },
      {
        path: '/media/news-mentions',
        labelKey: 'newsMentions',
        titleKey: 'newsMentions',
        description: 'News mentions and press coverage for Khalid Naami and KRONVEX.',
        component: <MediaNewsCoverage />,
      },
      {
        path: '/media/podcasts',
        labelKey: 'podcasts',
        titleKey: 'podcasts',
        description: 'Podcast appearances and discussions.',
        component: <MediaPodcasts />,
      },
      {
        path: '/media/product-videos',
        labelKey: 'productVideos',
        titleKey: 'productVideos',
        description: 'Product demos and engineering walkthroughs.',
        component: <MediaProductVideos />,
      },
      {
        path: '/media/webinars',
        labelKey: 'webinars',
        titleKey: 'webinars',
        description: 'Technical webinars and workshops.',
        component: <MediaWebinars />,
      },
    ],
  },
  resume: {
    headingKey: 'resumeHeading',
    items: [
      {
        path: '/resume/experience',
        labelKey: 'experience',
        titleKey: 'experienceTitle',
        description: 'Khalid Naami career: Founder & CEO of KRONVEX, quantitative analyst, and systems architect.',
        component: <ResumeExperience />,
      },
      {
        path: '/resume/education',
        labelKey: 'education',
        titleKey: 'educationTitle',
        description: 'Academic formation in Business Administration, Global Macroeconomics, and Big Data Science.',
        component: <ResumeEducation />,
      },
      {
        path: '/resume/articles',
        labelKey: 'articles',
        titleKey: 'articlesTitle',
        description: 'Selected technical and quantitative publications by Khalid Naami.',
        component: <ResumeArticles />,
      },
    ],
  },
};

export default function DocsPage({ section }: { section: 'books' | 'media' | 'resume' }) {
  const location = useLocation();
  const { t } = useI18n();
  const group = SECTIONS[section];
  const current =
    group.items.find((item) => item.path === location.pathname.replace(/\/+$/, '')) ||
    group.items[0];
  const currentTitle = t.docs[current.titleKey];

  return (
    <Layout title={currentTitle} description={current.description}>
      <div className="max-w-[1180px] mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="md:w-56 shrink-0">
          <div className="md:sticky md:top-20">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)] mb-3">
              {t.docs[group.headingKey]}
            </h2>
            <nav className="flex md:flex-col flex-wrap gap-1">
              {group.items.map((item) => {
                const active = item.path === current.path;
                return (
                  <Link
                    key={item.path}
                    to={`${item.path}/`}
                    className={`menu__link px-3 py-2 text-sm no-underline rounded transition-colors ${
                      active
                        ? 'menu__link--active font-semibold text-[var(--ifm-color-primary)] bg-black/5 dark:bg-white/5'
                        : 'text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)]'
                    }`}
                  >
                    {t.docs[item.labelKey]}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold mb-6">{currentTitle}</h1>
          {current.component}
        </main>
      </div>
    </Layout>
  );
}
