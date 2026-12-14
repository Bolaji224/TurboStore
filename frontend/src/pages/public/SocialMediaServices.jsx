import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PublicLayout, { Breadcrumbs } from './PublicLayout'
import { useAuth } from '../../context/AuthContext'
import { track } from '../../analytics/analytics'
import api from '../../services/api'

const STEPS = [
  { title: 'Browse services', text: 'Compare listings by platform, price, delivery time and what you receive.' },
  { title: 'Order from your wallet', text: 'Pay from your TurboStore wallet and share any details the provider needs.' },
  { title: 'Track delivery', text: 'Follow progress in your dashboard and confirm when the work is delivered.' },
]

export default function SocialMediaServices() {
  const { user } = useAuth()
  const [categories, setCategories] = useState(null)

  useEffect(() => {
    let alive = true
    api.get('/marketplace/categories')
      .then(r => { if (alive) setCategories(r.data?.data || []) })
      .catch(() => { if (alive) setCategories([]) })
    return () => { alive = false }
  }, [])

  const browseTo = user ? '/dashboard/marketplace' : '/register'

  return (
    <PublicLayout>
      <div className="pub-container">
        <Breadcrumbs items={[{ name: 'Social Media Services', path: '/social-media-services' }]} />

        <section className="pub-hero">
          <p className="pub-eyebrow">Marketplace · Social media marketing</p>
          <h1>Social media marketing services for Instagram, TikTok, Facebook, X and YouTube</h1>
          <p className="pub-lead">
            Find independent providers for content creation, account management, ad campaigns and
            platform-specific marketing. Every listing shows what you get and how long delivery takes,
            and orders are tracked in your TurboStore dashboard.
          </p>
          <div className="pub-cta-row">
            <Link to={browseTo} className="btn-primary" onClick={() => track('generate_lead', { lead_source: 'social_media_hero' })}>Browse services</Link>
            <Link to="/guides/choose-social-media-marketing-service" className="btn-secondary">How to choose a provider</Link>
          </div>
        </section>

        <section className="pub-section" aria-labelledby="categories">
          <h2 id="categories">Service categories</h2>
          {categories === null && <p>Loading categories…</p>}
          {categories?.length > 0 && (
            <div className="pub-grid">
              {categories.map(c => (
                <Link key={c.slug} to={browseTo} className="pub-card"
                  onClick={() => track('social_media_service_selected', { item_category: c.slug, location: 'public_category_grid' })}>
                  <h3><span aria-hidden="true">{c.icon} </span>{c.name}</h3>
                  {c.description && <p>{c.description}</p>}
                </Link>
              ))}
            </div>
          )}
          {categories?.length === 0 && <p>Sign in to browse the marketplace categories and services available now.</p>}
        </section>

        <section className="pub-section" aria-labelledby="how">
          <h2 id="how">How the marketplace works</h2>
          <div className="pub-grid">
            {STEPS.map((s, i) => (
              <div className="pub-card" key={s.title}>
                <span className="pub-step">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="pub-section" aria-labelledby="sell">
          <h2 id="sell">Offer your own marketing services</h2>
          <p>
            Are you a social media marketer, content creator or ad specialist? Create a supplier account,
            list your services and get paid through TurboStore.
          </p>
          <div className="pub-cta-row">
            <Link to="/supplier/register" className="btn-secondary">Become a supplier</Link>
          </div>
        </section>

        <section className="pub-section" aria-labelledby="learn">
          <h2 id="learn">Before you buy</h2>
          <p>
            Not sure what to look for? Read our checklist on <Link to="/guides/choose-social-media-marketing-service">how to choose a social media marketing service</Link>,
            covering goals, deliverables, timelines and red flags.
          </p>
        </section>
      </div>
    </PublicLayout>
  )
}
