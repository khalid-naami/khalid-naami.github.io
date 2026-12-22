import React from 'react';
import { Route, Routes } from 'react-router-dom';

import Home from './pages/index';
import BlogListPage from './pages/BlogListPage';
import BlogPostPage from './pages/BlogPostPage';
import BlogTagsPage from './pages/BlogTagsPage';
import BlogAuthorsPage from './pages/BlogAuthorsPage';
import DocsPage from './pages/DocsPage';
import MarkdownPage from './pages/MarkdownPage';
import PrivacyPage from './pages/privacy';
import IntelligencePage from './pages/intelligence';
import ChatPage from './pages/chat';
import GamePage from './pages/game';
import NewsletterPage from './pages/newsletter';
import SubscribePage from './pages/subscribe';
import PokemonTCGWantedPage from './pages/pokemon-tcg-wanted';
import DesignSystemPage from './pages/design-system';
import NotFoundPage from './pages/404';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* Blog */}
      <Route path="/blog" element={<BlogListPage />} />
      <Route path="/blog/tags" element={<BlogTagsPage />} />
      <Route path="/blog/tags/:tag" element={<BlogTagsPage />} />
      <Route path="/blog/authors" element={<BlogAuthorsPage />} />
      <Route path="/blog/*" element={<BlogPostPage />} />

      {/* Docs sections */}
      <Route path="/books/*" element={<DocsPage section="books" />} />
      <Route path="/media/*" element={<DocsPage section="media" />} />
      <Route path="/resume/*" element={<DocsPage section="resume" />} />

      {/* Standalone Pages */}
      <Route path="/about" element={<MarkdownPage pageKey="about" />} />
      <Route path="/contact" element={<MarkdownPage pageKey="contact" />} />
      <Route path="/terms" element={<MarkdownPage pageKey="terms" />} />
      <Route path="/disclaimer" element={<MarkdownPage pageKey="disclaimer" />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/intelligence" element={<IntelligencePage />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/newsletter" element={<NewsletterPage />} />
      <Route path="/subscribe" element={<SubscribePage />} />
      <Route path="/pokemon-tcg-wanted" element={<PokemonTCGWantedPage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
