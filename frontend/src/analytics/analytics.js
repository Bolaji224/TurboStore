/**
 * Analytics facade: Google Tag Manager first, GA4 (gtag.js) as fallback.
 *
 *  - VITE_GTM_ID set            → events go to window.dataLayer; configure GA4 *inside* GTM.
 *  - only VITE_GA4_MEASUREMENT_ID → gtag.js is used directly.
 *  - neither                    → every call is a no-op (safe in dev / tests).
 *
 * Never both: when GTM is configured, gtag.js is NOT loaded, so GA4 cannot
 * double count. The loader is injected once, at runtime, by initAnalytics()
 * (the build only adds GTM's <noscript> fallback), so there is exactly one
 * code path that can load a Google tag.
 *
 * PRIVACY: never pass emails, phone numbers, names, tokens, passwords or card
 * data. track() strips known-sensitive keys and values that look like an
 * email address or phone number as a safety net.
 */

// Ignore malformed IDs (typos, placeholders) instead of loading a broken tag.
const valid = (v, re) => (re.test(v) ? v : '')
export const GTM_ID = valid((import.meta.env.VITE_GTM_ID || '').trim(), /^GTM-[A-Z0-9]{4,12}$/)
export const GA4_ID = valid((import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim(), /^G-[A-Z0-9]{4,16}$/)

export const analyticsMode = GTM_ID ? 'gtm' : GA4_ID ? 'ga4' : 'off'

// Whole snake_case words only, so e.g. `company` or `item_name` are not stripped.
const SENSITIVE_KEYS = /(^|_)(email|e_mail|phone|phone_number|msisdn|password|passcode|token|secret|card|card_number|cvv|pan|otp|address|first_name|last_name|full_name)(_|$)/i
const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/
const PHONE_RE = /^\+?[\d\s().-]{7,}$/

let initialised = false
let lastPageKey = null

function w() { return typeof window !== 'undefined' ? window : null }

function gtag() {
  const win = w()
  if (!win) return
  win.dataLayer = win.dataLayer || []
  // gtag requires the `arguments` object, not an array.
  win.dataLayer.push(arguments) // eslint-disable-line prefer-rest-params
}

function loadScript(src) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

/** Idempotent. Safe to call on every app start. */
export function initAnalytics() {
  const win = w()
  if (!win || initialised || analyticsMode === 'off') return
  initialised = true
  win.dataLayer = win.dataLayer || []

  if (analyticsMode === 'gtm') {
    if (!win.__tsGtmLoaded) {
      setConsentDefaults()
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`)
      win.__tsGtmLoaded = true
    }
    return
  }

  if (!win.__tsGtagLoaded) {
    setConsentDefaults()
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`)
    gtag('js', new Date())
    // Page views are sent manually on route change (SPA) to avoid duplicates.
    gtag('config', GA4_ID, { send_page_view: false })
    win.__tsGtagLoaded = true
  }
}

/**
 * Google Consent Mode v2 defaults. The site does not run ads, so ad storage
 * is denied. Analytics storage is granted by default; wire a consent banner
 * to updateConsent() before targeting regions that require opt-in (EU/UK).
 */
function setConsentDefaults() {
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500,
  })
}

/** Call from a consent banner: updateConsent({ analytics: false }). */
export function updateConsent({ analytics }) {
  if (analyticsMode === 'off') return
  gtag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied' })
}

function sanitise(params = {}) {
  const out = {}
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    if (SENSITIVE_KEYS.test(k)) continue
    if (typeof v === 'string' && (EMAIL_RE.test(v) || PHONE_RE.test(v.trim()))) continue
    if (Array.isArray(v)) {
      out[k] = v.map(item => (item && typeof item === 'object' ? sanitise(item) : item))
    } else if (typeof v === 'object') {
      out[k] = sanitise(v)
    } else {
      out[k] = v
    }
  }
  return out
}

/** Send an event (GA4 recommended names where they exist, snake_case otherwise). */
export function track(event, params = {}) {
  const win = w()
  if (!win || analyticsMode === 'off') return
  const clean = sanitise(params)

  try {
    if (analyticsMode === 'gtm') {
      // Clear previous ecommerce payload, as Google recommends for GTM.
      if (clean.items) win.dataLayer.push({ ecommerce: null })
      win.dataLayer.push(clean.items ? { event, ecommerce: clean } : { event, ...clean })
    } else {
      gtag('event', event, clean)
    }
  } catch {
    // Analytics must never break the app.
  }
}

/** Page view for SPA navigation. De-duplicated per URL (React StrictMode-safe). */
export function trackPageView(path) {
  if (analyticsMode === 'off') return
  const key = path
  if (key === lastPageKey) return
  lastPageKey = key

  track('page_view', {
    page_location: window.location.origin + path,
    page_path: path,
    page_title: document.title,
  })
}

/** Helper for GA4 ecommerce item arrays. Prices in major units (₦). */
export function item({ id, name, category, category2, price, quantity = 1 }) {
  return {
    item_id: id,
    item_name: name,
    item_category: category,
    ...(category2 ? { item_category2: category2 } : {}),
    ...(price != null ? { price: Number(price) } : {}),
    quantity,
  }
}
