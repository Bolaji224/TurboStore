import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { initAnalytics, trackPageView } from './analytics'

/**
 * Sends one page_view per route change. Must be mounted AFTER <Seo/> so
 * document.title is already updated when the page view is recorded.
 * Query strings are dropped from page_path to avoid leaking tokens
 * (e.g. /reset-password?token=…).
 */
export default function RouteTracker() {
  const { pathname } = useLocation()

  useEffect(() => { initAnalytics() }, [])

  useEffect(() => {
    trackPageView(pathname)
  }, [pathname])

  return null
}
