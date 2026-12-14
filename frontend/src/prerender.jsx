/**
 * Build-time prerender entry (SSR bundle, never shipped to browsers).
 *
 * scripts/seo-build.mjs calls render(path) for every public, indexable page and
 * puts the HTML inside <div id="root">, so crawlers and link previewers that
 * don't run JavaScript still see the real headings, copy and links.
 *
 * Only signed-out, data-independent markup is produced: effects (API calls,
 * analytics, <Seo/>) don't run during renderToString. In the browser,
 * main.jsx uses createRoot, which replaces this markup with the live app.
 */
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './App.jsx'

export function render(path) {
  return renderToString(
    <StaticRouter location={path}>
      <AppRoutes />
    </StaticRouter>,
  )
}
