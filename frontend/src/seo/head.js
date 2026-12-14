/**
 * Builds the SEO <head> tags for a page as plain descriptors. Shared by the
 * runtime <Seo/> component and the build-time static HTML generator, so both
 * always emit identical tags.
 */
import { SITE, absoluteUrl } from './site.js'
import { buildJsonLd } from './schema.js'

/**
 * @param {string} origin  Canonical site origin, e.g. https://www.example.com ('' if unknown)
 * @param {{ page?: object, title?: string, noindex?: boolean }} opts
 * @returns {{ title: string, tags: {tag:string, attrs:object}[], jsonLd: object|null }}
 */
export function buildHead(origin, { page = null, title = null, noindex = false } = {}) {
  if (!page) {
    // Non-indexable app page / 404: title + robots only. No canonical.
    return {
      title: title ? `${title} | ${SITE.name}` : SITE.name,
      tags: [
        { tag: 'meta', attrs: { name: 'description', content: SITE.description } },
        { tag: 'meta', attrs: { name: 'robots', content: noindex === 'soft' ? 'noindex, follow' : 'noindex, nofollow' } },
      ],
      jsonLd: null,
    }
  }

  const url   = origin ? absoluteUrl(origin, page.path) : null
  const image = origin ? absoluteUrl(origin, SITE.defaultImagePath) : null
  const ogType = page.type === 'article' ? 'article' : 'website'

  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: page.description } },
    { tag: 'meta', attrs: { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' } },
    url && { tag: 'link', attrs: { rel: 'canonical', href: url } },

    { tag: 'meta', attrs: { property: 'og:type', content: ogType } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE.name } },
    { tag: 'meta', attrs: { property: 'og:locale', content: SITE.locale } },
    { tag: 'meta', attrs: { property: 'og:title', content: page.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: page.description } },
    url   && { tag: 'meta', attrs: { property: 'og:url', content: url } },
    image && { tag: 'meta', attrs: { property: 'og:image', content: image } },
    image && { tag: 'meta', attrs: { property: 'og:image:alt', content: SITE.defaultImageAlt } },
    page.type === 'article' && page.article?.published && { tag: 'meta', attrs: { property: 'article:published_time', content: page.article.published } },
    page.type === 'article' && page.article?.updated && { tag: 'meta', attrs: { property: 'article:modified_time', content: page.article.updated } },

    // 'summary' because the current share image is a logo, not a 1200×630 banner.
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: page.title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: page.description } },
    image && { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
    SITE.twitterHandle && { tag: 'meta', attrs: { name: 'twitter:site', content: SITE.twitterHandle } },
  ].filter(Boolean)

  return { title: page.title, tags, jsonLd: buildJsonLd(origin, page) }
}

/** Identity of a tag, used to replace rather than duplicate it. */
export function tagKey({ tag, attrs }) {
  if (tag === 'link') return `link[rel="${attrs.rel}"]`
  if (attrs.property) return `meta[property="${attrs.property}"]`
  return `meta[name="${attrs.name}"]`
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Serialise for static HTML (build time). */
export function renderHeadHtml(head) {
  const lines = [`<title>${esc(head.title)}</title>`]
  for (const t of head.tags) {
    const attrs = Object.entries(t.attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')
    lines.push(`<${t.tag} ${attrs} data-seo="1" />`)
  }
  if (head.jsonLd) {
    // Escape "<" so content can never close the script element.
    const json = JSON.stringify(head.jsonLd).replace(/</g, '\\u003c')
    lines.push(`<script type="application/ld+json" id="seo-jsonld">${json}</script>`)
  }
  return lines.join('\n    ')
}
