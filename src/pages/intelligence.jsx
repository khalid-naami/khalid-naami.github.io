import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import BrowserOnly from '@docusaurus/BrowserOnly';
import ThemedImage from '@theme/ThemedImage';

import GraphContainer from '../components/Intelligence/GraphContainer';
import { useI18n } from '../i18n/I18nContext';

function IntelligencePage() {
  const { t } = useI18n();
  return (
    <Layout
      title="Intelligence Graph — Second Brain"
      description="Explore the Intelligence Graph, a visual second brain mapping connections across quantitative finance, AI, and global macro."
    >
      <Head>
        <title>Intelligence Graph — Second Brain | Khalid Naami</title>
        <meta
          property="og:title"
          content="Intelligence | Second Brain by Khalid Naami"
        />
        <meta
          name="description"
          content="Explore the Intelligence Graph, a visual second brain mapping connections across quantitative finance, AI, and global macro."
        />
      </Head>
      <main style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1>{t.intelligence.title}</h1>
        </div>
        <div className="intelligence-page-desktop">
            <div style={{ width: '60%', margin: '0 auto' }}>
                <BrowserOnly fallback={<div>{t.intelligence.loading}</div>}>
                    {() => <GraphContainer />}
                </BrowserOnly>
            </div>
        </div>
        <div className="intelligence-page-mobile">
            <div style={{ textAlign: 'center', padding: '2rem', position: 'relative' }}>
            <ThemedImage
                alt="Second Brain"
                sources={{
                    light: '/img/intelligence_graph_mobile_light_v1.webp',
                    dark: '/img/intelligence_graph_mobile_dark_v1.webp',
                }}
                width={1500}
                height={853}
                style={{ width: '100%', height: 'auto', filter: 'blur(2px)' }}
                />
                <div className="intelligence-bubble">
                    {t.intelligence.mobileHint}
                </div>
            </div>
        </div>
      </main>
    </Layout>
  );
}

export default IntelligencePage; 