export const languages = { en: 'English', tr: 'Türkçe' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

export const categories = ['travel', 'notes'] as const;
export type Category = (typeof categories)[number];

export const ui = {
  en: {
    'nav.writing': 'Writing',
    'nav.about': 'About',
    'medium.title': 'Technical articles',
    'medium.intro': 'Technical articles I wrote. The newest are at the top. My profile:',
    'cat.travel': 'Travel',
    'cat.notes': 'Notes',
    'home.hello': "Hey, I'm",
    'home.now': 'Now',
    'home.latest': 'Latest posts',
    'home.all': 'All posts →',
    'home.timeline': 'Timeline',
    'posts.title': 'Writing',
    'posts.all': 'All',
    'posts.empty': 'Nothing here yet.',
    'map.label': 'Map of my trips',
    'map.read': 'Read the post →',
    'map.close': 'Close',
    'post.back': '← All posts',
    'post.translation': 'Bu yazıyı Türkçe oku',
    'about.title': 'About me',
    'about.skills': 'What I work with',
    'about.certs': 'Certifications',
    'about.loves': 'Things I love',
    'about.do': 'What I do',
    'about.been': "Where I've been",
    'about.blog': 'This blog',
    'about.cv': 'Ask for my CV by email',
    'about.cvSubject': 'CV request',
    'about.contact': 'Contact',
    'switch.label': 'Türkçeye geç',
    'switch.short': 'TR',
    'footer.rss': 'RSS',
    '404.title': 'Page not found',
    '404.home': 'Go to the home page',
  },
  tr: {
    'nav.writing': 'Yazılar',
    'nav.about': 'Hakkımda',
    'medium.title': 'Teknik yazılar',
    'medium.intro': 'Yazdığım teknik yazılar, yeniden eskiye. Profilim:',
    'cat.travel': 'Gezi',
    'cat.notes': 'Notlar',
    'home.hello': 'Selam, ben',
    'home.now': 'Şu sıralar',
    'home.latest': 'Son yazılar',
    'home.all': 'Tümü →',
    'home.timeline': 'Yol haritam',
    'posts.title': 'Yazılar',
    'posts.all': 'Tümü',
    'posts.empty': 'Henüz bir şey yok.',
    'map.label': 'Gezi haritam',
    'map.read': 'Yazıyı oku →',
    'map.close': 'Kapat',
    'post.back': '← Tüm yazılar',
    'post.translation': 'Read this post in English',
    'about.title': 'Hakkımda',
    'about.skills': 'Neyle çalışıyorum',
    'about.certs': 'Sertifikalar',
    'about.loves': 'Sevdiğim şeyler',
    'about.do': 'Ne yapıyorum',
    'about.been': 'Nerelerdeyim',
    'about.blog': 'Bu blog',
    'about.cv': "CV'mi e-postayla iste",
    'about.cvSubject': 'CV talebi',
    'about.contact': 'İletişim',
    'switch.label': 'Switch to English',
    'switch.short': 'EN',
    'footer.rss': 'RSS',
    '404.title': 'Sayfa bulunamadı',
    '404.home': 'Ana sayfaya dön',
  },
} as const;

export type UIKey = keyof (typeof ui)['en'];

export function t(lang: Lang, key: UIKey): string {
  return ui[lang][key] ?? ui[defaultLang][key];
}

/** Dile göre yol: href('tr', '/posts') -> '/tr/posts' */
export function href(lang: Lang, path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (lang === defaultLang) return p;
  return p === '/' ? `/${lang}/` : `/${lang}${p}`;
}

/** Mevcut yolun diğer dildeki karşılığı */
export function switchPath(pathname: string, to: Lang): string {
  const clean = pathname.replace(/^\/tr(?=\/|$)/, '') || '/';
  return href(to, clean);
}

export function formatDate(date: Date, lang: Lang): string {
  return date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
