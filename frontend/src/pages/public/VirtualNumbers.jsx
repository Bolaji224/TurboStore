import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PublicLayout, { Breadcrumbs } from './PublicLayout'
import { GUIDES } from '../../content/guides'
import { track } from '../../analytics/analytics'
import api from '../../services/api'

// Apps people commonly request numbers for. Availability is live and varies by country.
const POPULAR_APPS = ['WhatsApp', 'Telegram', 'Google', 'Instagram', 'TikTok', 'Discord', 'Facebook', 'X (Twitter)']

const STEPS = [
  { title: 'Pick a country', text: 'Choose from the countries currently in stock. Some apps expect a number from a specific region.' },
  { title: 'Choose the app', text: 'Select the app or website you are verifying. You see the live price before you buy.' },
  { title: 'Use the number', text: 'Enter the number on the app’s verification screen and request your code.' },
  { title: 'Get your SMS code', text: 'The code appears in your TurboStore dashboard as soon as it arrives.' },
]

const FAQ = [
  { q: 'What is a virtual phone number?', a: 'A real phone number that receives SMS over the internet instead of through a SIM card in your phone. TurboStore shows incoming codes in your dashboard.' },
  { q: 'How much does a virtual number cost?', a: 'Prices depend on the country and the app, and change with provider stock. You always see the exact price before you confirm, and you pay from your TurboStore wallet.' },
  { q: 'What happens if the code never arrives?', a: 'If no SMS arrives before the order window closes, the order is cancelled and the amount is returned to your TurboStore wallet.' },
  { q: 'Can I keep the number?', a: 'Numbers for SMS verification are temporary and may be reassigned later, so don’t use one for an account you will need to recover by SMS.' },
  { q: 'Will every app accept a virtual number?', a: 'Not always. Some apps detect and reject virtual numbers, and acceptance can change. Always follow the terms of the platform you are signing up to.' },
]

export default function VirtualNumbers() {
  const [countries, setCountries] = useState(null) // null = loading, [] = unavailable

  useEffect(() => {
    let alive = true
    api.get('/numbers/countries')
      .then(r => { if (alive) setCountries(r.data?.countries || []) })
      .catch(() => { if (alive) setCountries([]) })
    return () => { alive = false }
  }, [])

  const guides = GUIDES.filter(g => g.category === 'virtual-numbers')

  return (
    <PublicLayout>
      <div className="pub-container">
        <Breadcrumbs items={[{ name: 'Virtual Numbers', path: '/virtual-numbers' }]} />

        <section className="pub-hero">
          <p className="pub-eyebrow">Virtual numbers · SMS verification</p>
          <h1>Buy a virtual phone number for SMS verification</h1>
          <p className="pub-lead">
            Receive one-time SMS verification codes online without using your personal number.
            Choose a country and app, see the live price, and get your code in your dashboard.
            If no code arrives, the order is cancelled and refunded to your wallet.
          </p>
          <div className="pub-cta-row">
            <Link to="/register" className="btn-primary" onClick={() => track('generate_lead', { lead_source: 'virtual_numbers_hero' })}>Get a virtual number</Link>
            <Link to="/guides/receive-sms-verification-code-online" className="btn-secondary">How it works</Link>
          </div>
        </section>

        <section className="pub-section" aria-labelledby="how">
          <h2 id="how">How to get an SMS code with a virtual number</h2>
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

        <section className="pub-section" aria-labelledby="apps">
          <h2 id="apps">Numbers for popular apps and websites</h2>
          <p>People often use TurboStore numbers to verify accounts on apps like these. Stock changes throughout the day, so check live availability in your dashboard.</p>
          <ul className="pub-chips">{POPULAR_APPS.map(a => <li key={a}>{a}</li>)}</ul>
        </section>

        <section className="pub-section" aria-labelledby="countries">
          <h2 id="countries">International virtual numbers by country</h2>
          {countries === null && <p>Loading countries currently available…</p>}
          {countries?.length > 0 && (
            <>
              <p>Countries available right now ({countries.length}). Prices and stock for each app are shown after you choose a country.</p>
              <ul className="pub-chips">
                {countries.map(c => <li key={c.code}>{c.name}</li>)}
              </ul>
            </>
          )}
          {countries?.length === 0 && (
            <p>We offer numbers from many countries. Sign in to see the countries and apps available right now.</p>
          )}
        </section>

        <section className="pub-section" aria-labelledby="why">
          <h2 id="why">Why use a virtual number?</h2>
          <div className="pub-grid">
            <div className="pub-card"><h3>Keep your number private</h3><p>Sign up without exposing your personal number to marketing lists or data leaks.</p></div>
            <div className="pub-card"><h3>Test SMS flows</h3><p>Developers and QA teams can check OTP and sign-up flows without managing SIM cards.</p></div>
            <div className="pub-card"><h3>Pay only for what you use</h3><p>Fund your wallet once and pay per number. Orders that expire without a code are refunded to your wallet.</p></div>
          </div>
        </section>

        <section className="pub-section pub-faq" aria-labelledby="faq">
          <h2 id="faq">Virtual number FAQ</h2>
          {FAQ.map(f => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </section>

        <section className="pub-section" aria-labelledby="learn">
          <h2 id="learn">Learn more about virtual numbers</h2>
          <div className="pub-grid">
            {guides.map(g => (
              <Link key={g.slug} to={`/guides/${g.slug}`} className="pub-card">
                <h3>{g.title}</h3>
                <p>{g.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  )
}
