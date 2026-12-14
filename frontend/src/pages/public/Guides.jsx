import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import PublicLayout, { Breadcrumbs } from './PublicLayout'
import NotFound from './NotFound'
import { GUIDES, GUIDE_CATEGORIES, getGuide } from '../../content/guides'

const fmtDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** /guides — index of all guides, grouped by topic. */
export function GuidesIndex() {
  return (
    <PublicLayout>
      <div className="pub-container">
        <Breadcrumbs items={[{ name: 'Guides', path: '/guides' }]} />
        <section className="pub-hero">
          <p className="pub-eyebrow">Guides & resources</p>
          <h1>Guides to virtual numbers, SMS verification and social media marketing</h1>
          <p className="pub-lead">Practical, plain-English guides from the TurboStore team.</p>
        </section>

        {Object.entries(GUIDE_CATEGORIES).map(([key, cat]) => {
          const list = GUIDES.filter(g => g.category === key)
          if (!list.length) return null
          return (
            <section className="pub-section" key={key} aria-labelledby={`cat-${key}`}>
              <h2 id={`cat-${key}`}>{cat.label}</h2>
              <div className="pub-grid">
                {list.map(g => (
                  <Link key={g.slug} to={`/guides/${g.slug}`} className="pub-card">
                    <h3>{g.title}</h3>
                    <p>{g.description}</p>
                  </Link>
                ))}
              </div>
              <p style={{ marginTop: 14 }}><Link to={cat.hub}>Explore {cat.label.toLowerCase()} on TurboStore</Link></p>
            </section>
          )
        })}
      </div>
    </PublicLayout>
  )
}

/** /guides/:slug */
export function GuideArticle() {
  const { slug } = useParams()
  const guide = getGuide(slug)
  if (!guide) return <NotFound />

  const cat = GUIDE_CATEGORIES[guide.category]
  const related = guide.related.map(getGuide).filter(Boolean)

  return (
    <PublicLayout>
      <div className="pub-narrow pub-article">
        <Breadcrumbs items={[{ name: 'Guides', path: '/guides' }, { name: guide.title, path: `/guides/${guide.slug}` }]} />
        <article style={{ paddingTop: 28 }}>
          <h1>{guide.title}</h1>
          <p className="pub-meta">
            {cat?.label} · {guide.readingMinutes} min read · Updated <time dateTime={guide.updated}>{fmtDate(guide.updated)}</time>
          </p>
          <div className="prose">
            {guide.body.map((block, i) => <Block key={i} block={block} />)}
          </div>
        </article>

        {cat && (
          <section className="pub-section" aria-labelledby="next">
            <h2 id="next">Ready to get started?</h2>
            <div className="pub-cta-row">
              <Link to={cat.hub} className="btn-primary">Explore {cat.label.toLowerCase()}</Link>
              <Link to="/register" className="btn-secondary">Create a free account</Link>
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="pub-section" aria-labelledby="related">
            <h2 id="related">Related guides</h2>
            <div className="pub-grid">
              {related.map(g => (
                <Link key={g.slug} to={`/guides/${g.slug}`} className="pub-card">
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  )
}

function Block({ block }) {
  if (block.h2) return <h2>{block.h2}</h2>
  if (block.h3) return <h3>{block.h3}</h3>
  if (block.p) return <p><Inline text={block.p} /></p>
  if (block.ul) return <ul>{block.ul.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>
  if (block.ol) return <ol>{block.ol.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>
  if (block.note) return <div className="pub-note"><p><Inline text={block.note} /></p></div>
  return null
}

/** Renders **bold** and [internal links](/path). Only internal paths become <Link>s. */
function Inline({ text }) {
  const parts = []
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((\/[^)\s]*)\)/g
  let last = 0, m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1]) parts.push(<strong key={m.index}>{m[1]}</strong>)
    else parts.push(<Link key={m.index} to={m[3]}>{m[2]}</Link>)
    last = re.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <Fragment>{parts}</Fragment>
}
