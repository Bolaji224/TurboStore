#!/usr/bin/env node
/**
 * Sanity checks for the generated SEO output (run after seo-build).
 * Fails the build on problems that would silently hurt indexing.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SEO_PAGES } from '../src/seo/pages.js'

const dist = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'dist')
const errors = [], warnings = []
const titles = new Map(), descs = new Map()
// When the SSR bundle exists, every indexable page must ship prerendered content.
const prerendered = existsSync(join(dist, '..', 'dist-ssr', 'prerender.js'))

const count = (html, re) => (html.match(re) || []).length
const attr = (html, re) => (html.match(re) || [])[1]

for (const page of SEO_PAGES) {
  const rel = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`
  const file = join(dist, rel)
  if (!existsSync(file)) { errors.push(`${page.path}: missing dist/${rel}`); continue }
  const html = readFileSync(file, 'utf8')

  if (count(html, /<title>/g) !== 1) errors.push(`${page.path}: expected exactly one <title>`)
  if (count(html, /<meta name="description"/g) !== 1) errors.push(`${page.path}: expected exactly one meta description`)
  if (count(html, /<meta name="robots"/g) !== 1) errors.push(`${page.path}: expected exactly one robots meta`)
  if (/<meta name="robots" content="noindex/.test(html)) errors.push(`${page.path}: indexable page is marked noindex`)
  if (count(html, /rel="canonical"/g) > 1) errors.push(`${page.path}: multiple canonicals`)
  // Tags are loaded at runtime by initAnalytics(); a static loader here would double count.
  if (/googletagmanager\.com\/(gtm\.js|gtag\/js)/.test(html)) errors.push(`${page.path}: static Google tag loader found (would double count)`)

  if (prerendered) {
    const body = attr(html, /<div id="root">([\s\S]*?)<\/div>\s*<\/body>/) ?? ''
    if (!body.trim()) errors.push(`${page.path}: no prerendered content in #root`)
    else if (count(body, /<h1[\s>]/g) !== 1) errors.push(`${page.path}: prerendered content must have exactly one <h1>`)
  }

  const title = attr(html, /<title>([^<]*)<\/title>/)
  const desc  = attr(html, /<meta name="description" content="([^"]*)"/)
  if (title) {
    if (titles.has(title)) errors.push(`${page.path}: duplicate title with ${titles.get(title)}`)
    titles.set(title, page.path)
    if (title.length > 70) warnings.push(`${page.path}: title is ${title.length} chars (may be truncated)`)
  }
  if (desc) {
    if (descs.has(desc)) errors.push(`${page.path}: duplicate description with ${descs.get(desc)}`)
    descs.set(desc, page.path)
    if (desc.length < 70 || desc.length > 170) warnings.push(`${page.path}: description is ${desc.length} chars`)
  }

  const ld = attr(html, /<script type="application\/ld\+json" id="seo-jsonld">([\s\S]*?)<\/script>/)
  if (ld) { try { JSON.parse(ld) } catch { errors.push(`${page.path}: invalid JSON-LD`) } }
}

for (const shell of ['app.html', '404.html']) {
  const f = join(dist, shell)
  if (!existsSync(f)) { errors.push(`missing dist/${shell}`); continue }
  const html = readFileSync(f, 'utf8')
  if (!/<meta name="robots" content="noindex/.test(html)) errors.push(`${shell}: must be noindex`)
  if (/rel="canonical"/.test(html)) errors.push(`${shell}: must not have a canonical`)
}

for (const f of ['robots.txt', '.htaccess']) if (!existsSync(join(dist, f))) errors.push(`missing dist/${f}`)
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : ''
if (/^Disallow:\s*\/\s*$/m.test(robots)) errors.push('robots.txt blocks the whole site')

if (existsSync(join(dist, 'sitemap.xml'))) {
  const sm = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
  const locs = count(sm, /<loc>/g)
  if (locs !== SEO_PAGES.length) errors.push(`sitemap.xml has ${locs} URLs, expected ${SEO_PAGES.length}`)
  if (/\/(dashboard|admin|login|register)/.test(sm)) errors.push('sitemap.xml contains private/app URLs')
} else {
  warnings.push('sitemap.xml not generated (VITE_SITE_URL not set)')
}

for (const w of warnings) console.warn(`[seo-check] warning: ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`[seo-check] ERROR: ${e}`)
  process.exit(1)
}
console.log(`[seo-check] OK — ${SEO_PAGES.length} indexable pages checked`)
