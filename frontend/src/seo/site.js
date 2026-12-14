/**
 * Site-wide SEO facts. Plain data, no JSX/Vite APIs, so the build-time
 * generator (scripts/seo-build.mjs) can import it too.
 *
 * Only VERIFIED business facts belong here. Do not add addresses, phone
 * numbers, ratings or social profiles unless they are real and live.
 */
export const SITE = {
  name: 'TurboStore',
  // Default/fallback description (used for the generic app shell).
  description:
    'TurboStore gives you instant virtual phone numbers for SMS verification in many countries, plus a marketplace for social media marketing services.',
  locale: 'en_US',
  language: 'en',
  themeColor: '#031A11',
  logoPath: '/logo.png',
  // 1200×630 is ideal for link previews; the logo is used until a dedicated
  // social share image is designed (see SEO_IMPLEMENTATION_GUIDE.md).
  defaultImagePath: '/logo.png',
  defaultImageAlt: 'TurboStore logo',
  // Verified public profiles only (found live in the codebase).
  sameAs: [
    'https://www.tiktok.com/@turbo_stores',
  ],
  twitterHandle: null, // e.g. '@turbostore' once the account exists
}

/** Normalise a configured origin: https://example.com (no trailing slash). */
export function normaliseOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '')
}

/** Canonical form of a path: leading slash, no trailing slash (except root), no query/hash. */
export function canonicalPath(path) {
  let p = String(path || '/').split(/[?#]/)[0]
  if (!p.startsWith('/')) p = '/' + p
  if (p.length > 1) p = p.replace(/\/+$/, '')
  return p.toLowerCase()
}

export function absoluteUrl(origin, path) {
  return normaliseOrigin(origin) + canonicalPath(path)
}
