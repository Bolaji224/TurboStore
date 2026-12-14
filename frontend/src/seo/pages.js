/**
 * SINGLE SOURCE OF TRUTH for public, indexable routes.
 *
 * Consumed by:
 *  - <Seo/> (runtime head tags on client-side navigation)
 *  - scripts/seo-build.mjs (static per-route HTML, sitemap.xml, robots.txt, .htaccess)
 *
 * Plain data only. Every indexable page needs a unique title + description.
 * Keyword targets per page are documented in SEO_KEYWORD_STRATEGY.md.
 */
import { SITE } from './site.js'
import { GUIDES, GUIDE_CATEGORIES } from '../content/guides.js'

/** @typedef {{ path:string, title:string, description:string, h1?:string,
 *   schema?:string[], breadcrumbs?:{name:string,path:string}[],
 *   changefreq?:string, priority?:number, lastmod?:string,
 *   type?:'website'|'article', article?:object }} SeoPage */

/** @type {SeoPage[]} */
const STATIC_PAGES = [
  {
    path: '/',
    title: 'Virtual Phone Numbers for SMS Verification | TurboStore',
    description:
      'Get virtual phone numbers to receive SMS verification codes (OTPs) online. Pick a country and app, see the live price and pay from your wallet. Expired orders are refunded.',
    schema: ['Organization', 'WebSite'],
    changefreq: 'weekly',
    priority: 1.0,
  },
  {
    path: '/virtual-numbers',
    title: 'Buy Virtual Phone Numbers Online for SMS Verification | TurboStore',
    description:
      'Buy a virtual phone number online and receive SMS verification codes for popular apps. Numbers from many countries, live pricing, and refunds if no code arrives.',
    schema: ['Service'],
    service: {
      name: 'Virtual phone numbers for SMS verification',
      serviceType: 'Virtual phone number / SMS verification',
    },
    breadcrumbs: [{ name: 'Virtual Numbers', path: '/virtual-numbers' }],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/social-media-services',
    title: 'Social Media Marketing Services Marketplace | TurboStore',
    description:
      'Hire social media marketing services for Instagram, TikTok, Facebook, X and YouTube: content creation, account management and ad campaigns from independent providers.',
    schema: ['Service'],
    service: {
      name: 'Social media marketing services marketplace',
      serviceType: 'Social media marketing',
    },
    breadcrumbs: [{ name: 'Social Media Services', path: '/social-media-services' }],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/guides',
    title: 'Virtual Number, SMS & Social Media Guides | TurboStore',
    description:
      'Practical guides on virtual phone numbers, receiving SMS verification codes online, and choosing social media marketing services, from the TurboStore team.',
    schema: ['CollectionPage'],
    breadcrumbs: [{ name: 'Guides', path: '/guides' }],
    changefreq: 'weekly',
    priority: 0.6,
  },
]

const GUIDE_PAGES = GUIDES.map(g => ({
  path: `/guides/${g.slug}`,
  // seoTitle: shorter <title> for long H1s, so search results don't truncate it.
  title: `${g.seoTitle || g.title} | ${SITE.name}`,
  description: g.description,
  type: 'article',
  schema: ['Article'],
  article: { headline: g.title, published: g.published, updated: g.updated, section: GUIDE_CATEGORIES[g.category]?.label },
  breadcrumbs: [
    { name: 'Guides', path: '/guides' },
    { name: g.title, path: `/guides/${g.slug}` },
  ],
  lastmod: g.updated,
  changefreq: 'monthly',
  priority: 0.6,
}))

/** All indexable pages, in sitemap order. */
export const SEO_PAGES = [...STATIC_PAGES, ...GUIDE_PAGES]

/**
 * Non-indexable app routes (served by the SPA shell). Used for:
 *  - robots meta noindex at runtime
 *  - .htaccess SPA fallback (anything else is a real 404)
 *  - robots.txt disallow (private areas only; auth pages stay crawlable so
 *    crawlers can see their noindex)
 */
export const APP_ROUTE_PREFIXES = [
  'login', 'register', 'forgot-password', 'reset-password', 'verify-email',
  'activate-account', 'auth', 'dashboard', 'supplier', 'admin',
]

export const ROBOTS_DISALLOW = ['/dashboard', '/admin', '/auth/', '/activate-account', '/reset-password', '/verify-email']

/** Titles for noindex app pages (nicer browser tabs; never indexed). */
export const APP_TITLES = {
  '/login': 'Sign in',
  '/register': 'Create your account',
  '/forgot-password': 'Forgot password',
  '/reset-password': 'Reset password',
  '/verify-email': 'Verify email',
  '/activate-account': 'Activate your account',
  '/supplier/login': 'Supplier sign in',
  '/supplier/register': 'Become a supplier',
}

const BY_PATH = new Map(SEO_PAGES.map(p => [p.path, p]))

export function findSeoPage(path) {
  return BY_PATH.get(path) || null
}

export function isAppRoute(path) {
  const first = path.split('/')[1] || ''
  return APP_ROUTE_PREFIXES.includes(first)
}
