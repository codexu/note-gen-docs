export type SupportedLang = 'cn' | 'en';

export const siteConfig = {
  name: 'NoteGen',
  url: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://notegen.top'),
  githubUrl: 'https://github.com/codexu/note-gen',
  licenseUrl: 'https://github.com/codexu/note-gen/blob/dev/LICENSE',
};

export const homeSeo = {
  cn: {
    title: 'NoteGen - 开源免费的 AI Markdown 笔记软件',
    description: 'NoteGen 是开源免费的跨平台 AI 笔记软件。用 AI 将文字、语音和截图整理成 Markdown 笔记。桌面端可直接打开已有笔记文件夹，支持自建服务器、Git、OneDrive 和 iCloud Drive 等同步方式。',
    keywords: [
      'NoteGen',
      'AI 笔记软件',
      'Markdown 笔记',
      '开源笔记软件',
      '免费笔记软件',
      '跨平台笔记',
      '先记录再整理',
      'AI 写作',
      '本地笔记',
      '自建同步服务器',
      '网盘同步',
      'OneDrive 笔记',
      'iCloud Drive 笔记',
    ],
  },
  en: {
    title: 'NoteGen - Open Source AI Markdown Notes',
    description: 'Use AI to turn text, voice memos and screenshots into Markdown notes with NoteGen. Open existing folders on desktop and sync via your own server, Git, OneDrive or iCloud Drive.',
    keywords: [
      'NoteGen',
      'AI note-taking app',
      'Markdown notes',
      'open source notes app',
      'free notes app',
      'cross-platform notes',
      'capture first organize later',
      'AI writing',
      'local-first notes',
      'self-hosted sync',
      'cloud drive sync',
      'OneDrive notes',
      'iCloud Drive notes',
    ],
  },
} satisfies Record<SupportedLang, {
  title: string;
  description: string;
  keywords: string[];
}>;

export function normalizeLang(lang: string): SupportedLang {
  return lang === 'en' ? 'en' : 'cn';
}

export function getHtmlLang(lang: SupportedLang) {
  return lang === 'cn' ? 'zh-CN' : 'en';
}

export function getHomeAlternates(lang: SupportedLang) {
  return getPageAlternates(lang);
}

export function getPageAlternates(lang: SupportedLang, pathname = '') {
  return {
    canonical: `/${lang}${pathname}`,
    languages: {
      'zh-CN': `/cn${pathname}`,
      en: `/en${pathname}`,
      'x-default': `/cn${pathname}`,
    },
  };
}

export function getHomeJsonLd(lang: SupportedLang) {
  const seo = homeSeo[lang];
  const htmlLang = getHtmlLang(lang);

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteConfig.name,
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Windows, macOS, Linux, iOS, Android',
    url: new URL(`/${lang}`, siteConfig.url).toString(),
    downloadUrl: new URL(`/${lang}/download`, siteConfig.url).toString(),
    codeRepository: siteConfig.githubUrl,
    license: siteConfig.licenseUrl,
    isAccessibleForFree: true,
    inLanguage: htmlLang,
    description: seo.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: lang === 'cn'
      ? [
          '先记录，再整理',
          'AI 自动整理成 Markdown 笔记',
          '桌面端和移动端记录',
          '桌面端直接打开已有 Markdown 文件夹',
          '自建服务器、Git、S3 和 WebDAV 同步',
          'OneDrive 与 iCloud Drive 网盘同步',
          '本地笔记库',
          '开源免费',
        ]
      : [
          'Capture first, organize later',
          'AI organizes notes into Markdown drafts',
          'Capture on desktop and mobile',
          'Open existing Markdown folders on desktop',
          'Sync via your own server, Git, S3 or WebDAV',
          'OneDrive and iCloud Drive sync',
          'Local note library',
          'Open source and free',
        ],
    sameAs: [
      siteConfig.githubUrl,
    ],
  };
}
