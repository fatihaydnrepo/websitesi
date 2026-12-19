import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang, Category } from '../i18n/ui';

export type Post = CollectionEntry<'posts'>;

/** "en/my-trip" -> { lang: 'en', slug: 'my-trip' } */
export function parseId(id: string): { lang: Lang; slug: string } {
  const [lang, ...rest] = id.split('/');
  return { lang: (lang === 'tr' ? 'tr' : 'en') as Lang, slug: rest.join('/') };
}

export async function getPosts(lang: Lang, category?: Category): Promise<Post[]> {
  const all = await getCollection('posts', (p) => {
    if (p.data.draft && import.meta.env.PROD) return false;
    if (parseId(p.id).lang !== lang) return false;
    return category ? p.data.category === category : true;
  });
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function postSlug(post: Post): string {
  return parseId(post.id).slug;
}

export async function findTranslation(post: Post): Promise<Post | undefined> {
  const { lang, slug } = parseId(post.id);
  const other: Lang = lang === 'en' ? 'tr' : 'en';
  const all = await getCollection('posts');
  return all.find((p) => p.id === `${other}/${slug}` && !(p.data.draft && import.meta.env.PROD));
}
