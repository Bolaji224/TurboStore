import { Link, NavLink } from 'react-router-dom'
import Logo from '../../components/shared/Logo'
import { useAuth } from '../../context/AuthContext'
import { GUIDES } from '../../content/guides'
import './public.css'

const NAV = [
  { to: '/virtual-numbers',       label: 'Virtual Numbers' },
  { to: '/social-media-services', label: 'Social Media Services' },
  { to: '/guides',                label: 'Guides' },
]

/** Header + footer for public, indexable content pages. */
export default function PublicLayout({ children }) {
  const { user } = useAuth()

  return (
    <div className="pub">
      <header className="pub-header">
        <div className="pub-header-inner">
          <Logo />
          <nav className="pub-nav" aria-label="Main">
            {NAV.map(n => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          </nav>
          <div className="pub-actions">
            {user ? (
              <Link to="/dashboard" className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">Sign in</Link>
                <Link to="/register" className="btn-primary">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="pub-main">{children}</main>

      <PublicFooter />
    </div>
  )
}

export function PublicFooter() {
  return (
    <footer className="pub-footer">
      <div className="pub-footer-inner">
        <div>
          <Logo />
          <p>Virtual phone numbers for SMS verification and a marketplace for social media marketing services.</p>
        </div>
        <nav aria-label="Services">
          <h2>Services</h2>
          <ul>
            <li><Link to="/virtual-numbers">Virtual phone numbers</Link></li>
            <li><Link to="/social-media-services">Social media marketing services</Link></li>
            <li><Link to="/supplier/register">Sell your services</Link></li>
          </ul>
        </nav>
        <nav aria-label="Guides">
          <h2>Guides</h2>
          <ul>
            {GUIDES.slice(0, 4).map(g => (
              <li key={g.slug}><Link to={`/guides/${g.slug}`}>{g.title.split(':')[0].split('?')[0]}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2>Account</h2>
          <ul>
            <li><Link to="/register">Create an account</Link></li>
            <li><Link to="/login">Sign in</Link></li>
            <li><Link to="/guides">All guides</Link></li>
          </ul>
        </nav>
      </div>
      <p className="pub-copy">© {new Date().getFullYear()} TurboStore. All rights reserved.</p>
    </footer>
  )
}

/** Visible breadcrumb trail (mirrors the BreadcrumbList JSON-LD). */
export function Breadcrumbs({ items }) {
  const all = [{ name: 'Home', path: '/' }, ...items]
  return (
    <nav className="pub-crumbs" aria-label="Breadcrumb">
      <ol>
        {all.map((c, i) => (
          <li key={c.path}>
            {i < all.length - 1 ? <Link to={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
