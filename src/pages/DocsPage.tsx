import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Layout from '@theme/Layout';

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
  label: string;
  title: string;
  description: string;
  component: React.ReactNode;
}

const SECTIONS: Record<string, { heading: string; items: DocItem[] }> = {
  books: {
    heading: 'Books',
    items: [
      {
        path: '/books/to-read',
        label: 'To Read',
        title: 'Books To Read',
        description: 'Books on Khalid Naami reading list covering quantitative finance, macroeconomics, and technology.',
        component: <BooksToRead />,
      },
      {
        path: '/books/already-read',
        label: 'Already Read',
        title: 'Books Already Read',
        description: 'Books read by Khalid Naami across quantitative finance, AI, engineering, and strategy.',
        component: <BooksAlreadyRead />,
      },
    ],
  },
  media: {
    heading: 'Media',
    items: [
      {
        path: '/media/interviews',
        label: 'Interviews',
        title: 'Interviews',
        description: 'Interviews featuring Khalid Naami, Founder of KRONVEX.',
        component: <MediaInterviews />,
      },
      {
        path: '/media/news-mentions',
        label: 'News Mentions',
        title: 'News Mentions',
        description: 'News mentions and press coverage for Khalid Naami and KRONVEX.',
        component: <MediaNewsCoverage />,
      },
      {
        path: '/media/podcasts',
        label: 'Podcasts',
        title: 'Podcasts',
        description: 'Podcast appearances and discussions.',
        component: <MediaPodcasts />,
      },
      {
        path: '/media/product-videos',
        label: 'Product Videos',
        title: 'Product Videos',
        description: 'Product demos and engineering walkthroughs.',
        component: <MediaProductVideos />,
      },
      {
        path: '/media/webinars',
        label: 'Webinars',
        title: 'Webinars',
        description: 'Technical webinars and workshops.',
        component: <MediaWebinars />,
      },
    ],
  },
  resume: {
    heading: 'Resume',
    items: [
      {
        path: '/resume/experience',
        label: 'Experience',
        title: 'Experience - Resume',
        description: 'Khalid Naami career: Founder of KRONVEX, quantitative analyst, and systems architect.',
        component: <ResumeExperience />,
      },
      {
        path: '/resume/education',
        label: 'Education',
        title: 'Education - Resume',
        description: 'Academic formation in Business Administration, Global Macroeconomics, and Big Data Science.',
        component: <ResumeEducation />,
      },
      {
        path: '/resume/articles',
        label: 'Articles',
        title: 'Published Articles - Resume',
        description: 'Selected technical and quantitative publications by Khalid Naami.',
        component: <ResumeArticles />,
      },
    ],
  },
};

export default function DocsPage({ section }: { section: 'books' | 'media' | 'resume' }) {
  const location = useLocation();
  const group = SECTIONS[section];
  const current =
    group.items.find((item) => item.path === location.pathname.replace(/\/+$/, '')) ||
    group.items[0];

  return (
    <Layout title={current.title} description={current.description}>
      <div className="max-w-[1180px] mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="md:w-56 shrink-0">
          <div className="md:sticky md:top-20">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)] mb-3">
              {group.heading}
            </h2>
            <nav className="flex md:flex-col flex-wrap gap-1">
              {group.items.map((item) => {
                const active = item.path === current.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`menu__link px-3 py-2 text-sm no-underline rounded transition-colors ${
                      active
                        ? 'menu__link--active font-semibold text-[var(--ifm-color-primary)] bg-black/5 dark:bg-white/5'
                        : 'text-[var(--text-primary)] hover:text-[var(--ifm-color-primary)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold mb-6">{current.title}</h1>
          {current.component}
        </main>
      </div>
    </Layout>
  );
}
