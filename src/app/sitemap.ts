import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://testpicker.online';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/mock-tests',
    '/exam-dates',
    '/calculators',
    '/calculators/cmat-score-calculator',
    '/calculators/xat-score-calculator',
    '/calculators/cuet-pg-score-calculator',
    '/blogs',
    '/contact',
    '/about',
    '/privacy',
    '/terms',
    '/disclaimer',
    '/cookie-policy',
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/exam-dates' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route.startsWith('/calculators') || route === '/mock-tests' ? 0.9 : 0.7,
  }));
}
