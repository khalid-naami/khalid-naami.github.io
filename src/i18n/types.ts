export type LocaleCode = 'en' | 'ar' | 'fr' | 'es' | 'de' | 'zh-CN';

export interface LocaleOption {
  code: LocaleCode;
  badge: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'en', badge: 'EN', nativeName: 'English (United States)', dir: 'ltr' },
  { code: 'ar', badge: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'fr', badge: 'FR', nativeName: 'Français (France)', dir: 'ltr' },
  { code: 'es', badge: 'ES', nativeName: 'Español (España)', dir: 'ltr' },
  { code: 'de', badge: 'DE', nativeName: 'Deutsch (Deutschland)', dir: 'ltr' },
  { code: 'zh-CN', badge: 'ZH-CN', nativeName: '简体中文 (中国)', dir: 'ltr' },
];

export interface TranslationSchema {
  nav: {
    books: string;
    media: string;
    resume: string;
    game: string;
    blog: string;
    intelligence: string;
    chat: string;
    newsletter: string;
    search: string;
    searchTitle: string;
    lightMode: string;
    darkMode: string;
    languageLabel: string;
    toggleMenu: string;
  };
  search: {
    placeholder: string;
    clear: string;
    close: string;
    noMatchesPrefix: string;
    tryKeywords: string;
    quickPicks: string;
    resultSingular: string;
    resultPlural: string;
    navHint: string;
    tabs: {
      all: string;
      blog: string;
      books: string;
      media: string;
      resume: string;
      lab: string;
      pages: string;
    };
    badges: {
      books: string;
      media: string;
      resume: string;
      lab: string;
      page: string;
      legal: string;
      blog: string;
    };
  };
  footer: {
    stayInTouch: string;
    copyright: string;
    groups: {
      writing: string;
      reading: string;
      interactiveLab: string;
      feedsAgents: string;
      resume: string;
      media: string;
      khalidNaami: string;
      legalTrust: string;
    };
    links: {
      blogArticles: string;
      blogTags: string;
      authors: string;
      newsletter: string;
      booksToRead: string;
      booksAlreadyRead: string;
      intelligenceGraph: string;
      zoroAiChat: string;
      interactiveGame: string;
      mcpServer: string;
      terminalCli: string;
      rssFeed: string;
      agentDiscovery: string;
      agentGuide: string;
      experience: string;
      education: string;
      publishedArticles: string;
      interviews: string;
      newsMentions: string;
      podcasts: string;
      webinars: string;
      aboutMe: string;
      contact: string;
      bookCall: string;
      kronvex: string;
      githubProfile: string;
      privacyPolicy: string;
      termsOfService: string;
      disclaimer: string;
    };
  };
  home: {
    banner1: string;
    banner2: string;
    whoAmI: {
      title: string;
      headlinePrefix: string;
      tagline: string;
      reachMePrefix: string;
      reachMeSuffix: string;
    };
    beliefs: {
      title: string;
      subtitle: string;
      chartLoading: string;
      followProgressPrefix: string;
      followProgressSuffix: string;
    };
    latestPosts: {
      title: string;
      subtitle: string;
    };
    newsletterCta: {
      label: string;
      description: string;
      subscribe: string;
      subscribeLong: string;
    };
    outsideWork: {
      title: string;
      subtitle: string;
      note: string;
    };
    journey: {
      title: string;
      items: {
        y2009: string;
        y2022: string;
        y2023a: string;
        y2023b: string;
        y2023cBefore: string;
        y2023cAfter: string;
        y2024a: string;
        y2024bBefore: string;
        y2024bAfter: string;
        y2024c: string;
        y2025Before: string;
        y2025After: string;
        y2026aBefore: string;
        y2026aAfter: string;
        y2026b: string;
      };
    };
  };
  blog: {
    archiveTitle: string;
    archiveSubtitle: string;
    articlesCount: string;
    searchPlaceholder: string;
    minRead: string;
    noMatch: string;
    allArticles: string;
    founderOf: string;
    olderPost: string;
    newerPost: string;
    tagsTitle: string;
    allTags: string;
    articlesTagged: string;
    authorTitle: string;
    authorBio: string;
    personalGithub: string;
    kronvexGithub: string;
    allCountArticles: string;
    categories: {
      all: string;
      scienceTech: string;
      globalEconomy: string;
    };
  };
  docs: {
    booksHeading: string;
    booksToRead: string;
    booksToReadTitle: string;
    booksAlreadyRead: string;
    booksAlreadyReadTitle: string;
    mediaHeading: string;
    interviews: string;
    newsMentions: string;
    podcasts: string;
    productVideos: string;
    webinars: string;
    resumeHeading: string;
    experience: string;
    experienceTitle: string;
    education: string;
    educationTitle: string;
    articles: string;
    articlesTitle: string;
  };
  intelligence: {
    title: string;
    loading: string;
    mobileHint: string;
  };
  notFound: {
    title: string;
    description: string;
    returnHome: string;
    exploreBlog: string;
  };
}
