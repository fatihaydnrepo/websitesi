import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import profile from '../../data/profile.json';
import { getPosts, postSlug } from '../../lib/posts';
import { href } from '../../i18n/ui';

export async function GET(context: APIContext) {
  const posts = await getPosts('tr');
  return rss({
    title: profile.name,
    description: profile.intro['tr'],
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: href('tr', `/posts/${postSlug(p)}`),
    })),
  });
}
