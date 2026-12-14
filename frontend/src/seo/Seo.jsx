import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { buildHead, tagKey } from './head.js'
import { findSeoPage, isAppRoute, APP_TITLES } from './pages.js'
import { canonicalPath, normaliseOrigin } from './site.js'

/** Canonical origin: configured site URL, else the current origin. */
export const SITE_ORIGIN = normaliseOrigin(import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : ''))

/**
 * Keeps <head> in sync with the current route on client-side navigation.
 * Mounted once at the app root; pages don't need to do anything.
 *
 * It updates the same elements the static HTML ships with (matched by
 * name/property/rel), so tags are replaced, never duplicated.
 */
export default function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = canonicalPath(pathname)
    const page = findSeoPage(path)

    const head = page
      ? buildHead(SITE_ORIGIN, { page })
      : isAppRoute(path)
        ? buildHead(SITE_ORIGIN, { title: APP_TITLES[path] || 'Dashboard', noindex: path in APP_TITLES ? 'soft' : true })
        : buildHead(SITE_ORIGIN, { title: 'Page not found', noindex: 'soft' })

    applyHead(head)
  }, [pathname])

  return null
}

function applyHead(head) {
  document.title = head.title

  // Remove SEO tags that the new page doesn't define (e.g. canonical on a noindex page).
  const wanted = new Set(head.tags.map(tagKey))
  document.head.querySelectorAll('[data-seo]').forEach(el => {
    const key = el.tagName === 'LINK'
      ? `link[rel="${el.getAttribute('rel')}"]`
      : el.hasAttribute('property') ? `meta[property="${el.getAttribute('property')}"]` : `meta[name="${el.getAttribute('name')}"]`
    if (!wanted.has(key)) el.remove()
  })

  for (const t of head.tags) {
    let el = document.head.querySelector(tagKey(t))
    if (!el) {
      el = document.createElement(t.tag)
      document.head.appendChild(el)
    }
    for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v)
    el.setAttribute('data-seo', '1')
  }

  let ld = document.getElementById('seo-jsonld')
  if (head.jsonLd) {
    if (!ld) {
      ld = document.createElement('script')
      ld.type = 'application/ld+json'
      ld.id = 'seo-jsonld'
      document.head.appendChild(ld)
    }
    ld.textContent = JSON.stringify(head.jsonLd)
  } else if (ld) {
    ld.remove()
  }
}

/** Convenience for pages that render a list of internal links. */
export function seoPage(path) {
  return findSeoPage(canonicalPath(path))
}
