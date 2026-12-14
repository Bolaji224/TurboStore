#!/usr/bin/env node
/**
 * Post-build SEO step (runs after `vite build`).
 *
 * The app is a client-rendered SPA, so without this step every URL would ship
 * the same <head>. Using the SAME registry and head builder as the runtime
 * <Seo/> component (src/seo/*), this writes:
 *
 *   dist/index.html              home page head (+ Search Console meta if configured)
 *   dist/<route>.html            one file per indexable route, e.g. dist/guides/what-is-a-virtual-phone-number.html
 *   dist/app.html                noindex shell for login/dashboard/admin/supplier routes
 *   dist/404.html                noindex "page not found" shell (served with HTTP 404)
 *   dist/sitemap.xml             indexable routes only (needs VITE_SITE_URL)
 *   dist/robots.txt
 *   dist/.htaccess               Apache routing: clean URLs, real 404s, SPA fallback for app routes
 *
 * Nothing here contacts Google or any external service.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

import { SEO_PAGES, APP_ROUTE_PREFIXES, ROBOTS_DISALLOW } from '../src/seo/pages.js'
import { buildHead, renderHeadHtml } from '../src/seo/head.js'
import { normaliseOrigin, absoluteUrl } from '../src/seo/site.js'
import { pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const mode = process.env.SEO_MODE || 'production' // same .env files `vite build` reads
const env  = { ...loadEnv(mode, root, 'VITE_'), ...pick(process.env, /^VITE_/) }

const ORIGIN       = normaliseOrigin(env.VITE_SITE_URL)
const GTM_ID       = /^GTM-[A-Z0-9]{4,12}$/.test(env.VITE_GTM_ID || '') ? env.VITE_GTM_ID : ''
const VERIFICATION = (env.VITE_GOOGLE_SITE_VERIFICATION || '').trim()

const warnings = []
if (!ORIGIN) warnings.push('VITE_SITE_URL is not set: canonical URLs, og:url, JSON-LD and sitemap.xml were NOT generated. Set it (e.g. https://www.yourdomain.com) and rebuild before deploying.')
else if (!/^https:\/\/[^/]+$/.test(ORIGIN)) warnings.push(`VITE_SITE_URL should be an https origin with no path; got "${ORIGIN}".`)
if (env.VITE_GTM_ID && !GTM_ID) warnings.push(`VITE_GTM_ID "${env.VITE_GTM_ID}" is not a valid GTM container ID (GTM-XXXXXXX); ignored.`)
if (VERIFICATION && !/^[A-Za-z0-9_-]{10,100}$/.test(VERIFICATION)) warnings.push('VITE_GOOGLE_SITE_VERIFICATION has unexpected characters; ignored. Use only the content="…" value from Search Console.')
const verification = /^[A-Za-z0-9_-]{10,100}$/.test(VERIFICATION) ? VERIFICATION : ''

const templatePath = join(dist, 'index.html')
if (!existsSync(templatePath)) {
  console.error('[seo] dist/index.html not found — run `vite build` first.')
  process.exit(1)
}
const template = readFileSync(templatePath, 'utf8')

// ── Prerender (optional): SSR bundle built by `vite build --ssr src/prerender.jsx` ──
// Renders the signed-out markup of each public page into #root so non-JS
// crawlers see real content. createRoot() in main.jsx replaces it on load.
const ssrEntry = join(root, 'dist-ssr', 'prerender.js')
let prerender = null
if (existsSync(ssrEntry)) {
  // Minimal browser stubs for code that reads storage/media queries while rendering.
  const store = { getItem: () => null, setItem() {}, removeItem() {} }
  globalThis.localStorage ??= store
  globalThis.window ??= { localStorage: store, matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }), location: { origin: ORIGIN || 'http://localhost', pathname: '/', search: '' } }
  try {
    prerender = (await import(pathToFileURL(ssrEntry).href)).render
  } catch (e) {
    warnings.push(`Prerender bundle failed to load (${e.message}); pages ship head tags only.`)
  }
} else {
  warnings.push('dist-ssr/prerender.js not found; public pages ship head tags only (run the full `npm run build`).')
}

function prerenderBody(path) {
  if (!prerender) return ''
  try {
    return prerender(path)
  } catch (e) {
    warnings.push(`Prerender failed for ${path}: ${e.message}`)
    return ''
  }
}

// ── HTML generation ──────────────────────────────────────────────────────────
function render({ head, extraHead = '', body = '' }) {
  let html = template
    // Drop the template's generic defaults; the generated block replaces them.
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')

  const block = `\n    ${renderHeadHtml(head)}${extraHead ? `\n    ${extraHead}` : ''}\n  </head>`
  html = html.replace(/\s*<\/head>/, block)

  if (body) html = html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)

  if (GTM_ID) {
    const noscript = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
    html = html.replace(/<body([^>]*)>/, `<body$1>\n    ${noscript}`)
  }
  return html
}

function write(rel, content) {
  const file = join(dist, rel)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const written = []
for (const page of SEO_PAGES) {
  const extraHead = page.path === '/' && verification
    ? `<meta name="google-site-verification" content="${verification}" />`
    : ''
  const html = render({ head: buildHead(ORIGIN, { page }), extraHead, body: prerenderBody(page.path) })
  const rel = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`
  write(rel, html)
  written.push(rel)
}

write('app.html', render({ head: buildHead(ORIGIN, { title: null, noindex: true }) }))
write('404.html', render({ head: buildHead(ORIGIN, { title: 'Page not found', noindex: 'soft' }), body: prerenderBody('/__not-found__') }))
written.push('app.html', '404.html')

// ── sitemap.xml ──────────────────────────────────────────────────────────────
const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
if (ORIGIN) {
  const urls = SEO_PAGES.map(p => [
    '  <url>',
    `    <loc>${xmlEsc(absoluteUrl(ORIGIN, p.path))}</loc>`,
    // lastmod only when a real content date is known — never the build time.
    p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>` : null,
    p.changefreq ? `    <changefreq>${p.changefreq}</changefreq>` : null,
    p.priority != null ? `    <priority>${Number(p.priority).toFixed(1)}</priority>` : null,
    '  </url>',
  ].filter(Boolean).join('\n'))
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
  written.push('sitemap.xml')
}

// ── robots.txt ───────────────────────────────────────────────────────────────
// Disallow only private areas. Login/register stay crawlable so crawlers can see
// their noindex tag. robots.txt is NOT access control — the API enforces auth.
const robots = [
  'User-agent: *',
  ...ROBOTS_DISALLOW.map(p => `Disallow: ${p}`),
  'Allow: /',
  '',
  ...(ORIGIN ? [`Sitemap: ${ORIGIN}/sitemap.xml`, ''] : []),
].join('\n')
write('robots.txt', robots)
written.push('robots.txt')

// ── .htaccess (Apache / shared hosting) ─────────────────────────────────────
const appRoutes = APP_ROUTE_PREFIXES.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
const htaccess = `# Generated by scripts/seo-build.mjs — do not edit by hand; edit the script instead.
Options -MultiViews
DirectorySlash Off
DirectoryIndex index.html index.php
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Leave a backend that lives under this document root alone.
  RewriteRule ^(api|storage|sanctum)(/|$) - [L]

  # Canonical URLs: one URL per page.
  #   /index.html      -> /
  #   /guides.html     -> /guides
  #   /guides/         -> /guides
  RewriteCond %{THE_REQUEST} \\s/+index\\.html[\\s?] [NC]
  RewriteRule ^ / [R=301,L]
  RewriteCond %{THE_REQUEST} \\s/+([^?\\s]+?)\\.html[\\s?] [NC]
  RewriteCond %1 !^(app|404)$
  RewriteRule ^ /%1 [R=301,L]
  RewriteRule ^(.+)/$ /$1 [R=301,L]

  # Home page.
  RewriteRule ^$ index.html [L]

  # Existing files (assets, sitemap.xml, robots.txt, images) are served as-is.
  RewriteCond %{REQUEST_FILENAME} -f
  RewriteRule ^ - [L]

  # Pre-rendered public pages: /virtual-numbers -> virtual-numbers.html
  RewriteCond %{REQUEST_FILENAME}.html -f
  RewriteRule ^(.+)$ $1.html [L]

  # Signed-in app areas: SPA shell (noindex).
  RewriteRule ^(${appRoutes})(/.*)?$ app.html [L]

  # Everything else is a real 404 (served by ErrorDocument /404.html).
  RewriteRule ^ - [R=404,L]
</IfModule>

<IfModule mod_headers.c>
  # Hashed build assets never change: cache for a year.
  <If "%{REQUEST_URI} =~ m#^/assets/#">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </If>
  <FilesMatch "\\.(html)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  # Belt and braces: the app shell is never indexed.
  <Files "app.html">
    Header set X-Robots-Tag "noindex, nofollow"
  </Files>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/xml application/xml text/plain
</IfModule>
`
write('.htaccess', htaccess)
written.push('.htaccess')

// ── report ───────────────────────────────────────────────────────────────────
console.log(`[seo] prerendered bodies: ${prerender ? 'yes' : 'no'} · origin: ${ORIGIN || '(not set)'} · GTM noscript: ${GTM_ID ? 'yes' : 'no'} · Search Console meta: ${verification ? 'yes' : 'no'}`)
console.log(`[seo] wrote ${written.length} files: ${written.join(', ')}`)
for (const w of warnings) console.warn(`[seo] WARNING: ${w}`)

function pick(obj, re) {
  return Object.fromEntries(Object.entries(obj).filter(([k]) => re.test(k)))
}
