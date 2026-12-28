import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import { useI18n } from '../i18n/I18nContext';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Layout
      title="404 - Page Not Found"
      description="The page you are looking for might have been moved or doesn't exist. Return to Khalid Naami's homepage for Finance AI and Macroeconomics insights."
    >
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="container margin-vert--xl text-center">
        <div className="row">
          <div className="col col--6 col--offset-3">
            <h1 className="hero__title text-5xl font-bold mb-6">{t.notFound.title}</h1>
            <p className="text-xl mb-8">
              {t.notFound.description}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                className="button button--primary button--lg"
                to="/">
                {t.notFound.returnHome}
              </Link>
              <Link
                className="button button--secondary button--lg"
                to="/blog/">
                {t.notFound.exploreBlog}
              </Link>
            </div>
            <div className="mt-12 opacity-50">
              <img 
                src="/img/zoro-media.webp" 
                alt="Zoro Logo" 
                width={150}
                height={163}
                style={{ width: '150px', height: 'auto', filter: 'grayscale(100%)' }}
                className="mx-auto"
              />
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
