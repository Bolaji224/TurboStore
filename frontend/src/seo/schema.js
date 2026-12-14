/**
 * JSON-LD builders. Only verified facts are emitted. No ratings, reviews,
 * prices, addresses or availability are added because none are verified as
 * stable public facts (prices are live and vary by country/service).
 */
import { SITE, absoluteUrl } from './site.js'

const orgId  = origin => `${absoluteUrl(origin, '/')}#organization`
const siteId = origin => `${absoluteUrl(origin, '/')}#website`

export function organization(origin) {
  return {
    '@type': 'Organization',
    '@id': orgId(origin),
    name: SITE.name,
    url: absoluteUrl(origin, '/'),
    logo: { '@type': 'ImageObject', url: absoluteUrl(origin, SITE.logoPath) },
    ...(SITE.sameAs.length ? { sameAs: SITE.sameAs } : {}),
  }
}

export function website(origin) {
  // No SearchAction: the site has no public search results page.
  return {
    '@type': 'WebSite',
    '@id': siteId(origin),
    name: SITE.name,
    url: absoluteUrl(origin, '/'),
    inLanguage: SITE.language,
    publisher: { '@id': orgId(origin) },
  }
}

export function breadcrumbs(origin, crumbs) {
  const items = [{ name: 'Home', path: '/' }, ...crumbs]
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(origin, c.path),
    })),
  }
}

export function service(origin, page) {
  return {
    '@type': 'Service',
    name: page.service.name,
    serviceType: page.service.serviceType,
    description: page.description,
    url: absoluteUrl(origin, page.path),
    provider: { '@id': orgId(origin) },
  }
}

export function collectionPage(origin, page) {
  return {
    '@type': 'CollectionPage',
    name: page.title,
    description: page.description,
    url: absoluteUrl(origin, page.path),
    isPartOf: { '@id': siteId(origin) },
  }
}

export function article(origin, page) {
  return {
    '@type': 'Article',
    headline: page.article.headline,
    description: page.description,
    datePublished: page.article.published,
    dateModified: page.article.updated || page.article.published,
    ...(page.article.section ? { articleSection: page.article.section } : {}),
    inLanguage: SITE.language,
    mainEntityOfPage: absoluteUrl(origin, page.path),
    image: absoluteUrl(origin, SITE.defaultImagePath),
    author: { '@id': orgId(origin) },
    publisher: { '@id': orgId(origin) },
  }
}

/** Build the full @graph for a registry page. */
export function buildJsonLd(origin, page) {
  if (!origin || !page) return null
  const graph = []
  const types = page.schema || []

  // Organization + WebSite are defined once (home) and referenced by @id elsewhere,
  // but including Organization on every page keeps references resolvable.
  graph.push(organization(origin))
  if (types.includes('WebSite')) graph.push(website(origin))
  if (types.includes('Service') && page.service) graph.push(service(origin, page))
  if (types.includes('CollectionPage')) graph.push(collectionPage(origin, page))
  if (types.includes('Article') && page.article) graph.push(article(origin, page))
  if (page.breadcrumbs?.length) graph.push(breadcrumbs(origin, page.breadcrumbs))

  return { '@context': 'https://schema.org', '@graph': graph }
}
