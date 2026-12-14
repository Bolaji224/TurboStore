import { Link } from 'react-router-dom'
import PublicLayout from './PublicLayout'

/**
 * Real 404 page. On Apache the server also returns HTTP 404 for unknown URLs
 * (see the generated .htaccess); <Seo/> marks it noindex.
 */
export default function NotFound() {
  return (
    <PublicLayout>
      <div className="pub-container">
        <section className="pub-hero" style={{ textAlign: 'center', padding: '72px 0' }}>
          <p className="pub-eyebrow">Error 404</p>
          <h1>We couldn’t find that page</h1>
          <p className="pub-lead" style={{ margin: '0 auto 24px' }}>
            The link may be broken or the page may have moved. Try one of these instead:
          </p>
          <div className="pub-cta-row" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn-primary">Home</Link>
            <Link to="/virtual-numbers" className="btn-secondary">Virtual numbers</Link>
            <Link to="/social-media-services" className="btn-secondary">Social media services</Link>
            <Link to="/guides" className="btn-secondary">Guides</Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  )
}
