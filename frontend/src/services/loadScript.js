const pending = new Map()

/**
 * Loads a third-party script once, on demand. Lets heavy vendor scripts
 * (e.g. Paystack inline.js) load only on the pages that need them instead of
 * blocking every page — which helps Core Web Vitals on public pages.
 */
export function loadScript(src, { globalName } = {}) {
  if (globalName && typeof window !== 'undefined' && window[globalName]) return Promise.resolve()
  if (pending.has(src)) return pending.get(src)

  const p = new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = src
    el.async = true
    el.onload = () => resolve()
    el.onerror = () => { pending.delete(src); el.remove(); reject(new Error(`Failed to load ${src}`)) }
    document.head.appendChild(el)
  })
  pending.set(src, p)
  return p
}

export const PAYSTACK_INLINE_SRC = 'https://js.paystack.co/v1/inline.js'
export const loadPaystack = () => loadScript(PAYSTACK_INLINE_SRC, { globalName: 'PaystackPop' })
