// Production uses same-origin /api (Vercel forwards it to the backend). Local dev talks to port 8000.
const BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:8000')
const KEY = 'safen:'

async function get(path, params = {}) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  const res = await fetch(`${BASE}/api${path}${qs ? `?${qs}` : ''}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

// Saved copy lives in this browser only, so pages still open without a connection.
const save = (k, data) => { try { localStorage.setItem(KEY + k, JSON.stringify({ data, at: new Date().toISOString() })) } catch { /* storage full or blocked */ } }
const load = (k) => { try { return JSON.parse(localStorage.getItem(KEY + k)) } catch { return null } }

async function cached(key, fn) {
  try {
    const data = await fn()
    save(key, data)
    return { data, at: new Date().toISOString(), stale: false }
  } catch (e) {
    const s = load(key)
    if (s) return { ...s, stale: true }
    throw e
  }
}

export const getCategories = () => cached('categories', () => get('/categories'))
export const getArticles = (kind) => cached(`articles:${kind}`, () => get('/articles', { kind }))
export const getOpportunities = () => cached('opportunities', () => get('/opportunities'))
export const getArticle = (slug) => cached(`article:${slug}`, () => get(`/articles/${encodeURIComponent(slug)}`))

export async function getOrganisations(q, category) {
  if (!q && !category) return cached('orgs', () => get('/organisations'))
  try {
    return { data: await get('/organisations', { q, category }), at: new Date().toISOString(), stale: false }
  } catch (e) {
    const s = load('orgs')
    if (!s) throw e
    const needle = (q || '').toLowerCase()
    const data = s.data.filter((o) => (!category || o.category?.slug === category) && o.name.toLowerCase().includes(needle))
    return { data, at: s.at, stale: true }
  }
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export async function postChat(message, history) {
  const res = await fetch(`${BASE}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  })
  if (!res.ok) {
    let msg = 'The assistant could not be reached.'
    try { msg = (await res.json()).detail || msg } catch { /* keep default */ }
    throw new Error(typeof msg === 'string' ? msg : 'Please shorten your message and try again.')
  }
  return res.json()
}

// Keep only digits and a leading +, so brackets, dashes and spaces never break the phone link.
export const telHref = (v) => `tel:${v.replace(/[^\d+]/g, '')}`

export async function postFeedback(kind, message, page, website) {
  const res = await fetch(`${BASE}/api/feedback`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, message, page: page || null, website: website || null }),
  })
  if (!res.ok) {
    let msg = 'Your message could not be sent. Please try again.'
    try { const d = (await res.json()).detail; if (typeof d === 'string') msg = d } catch { /* keep default */ }
    throw new Error(msg)
  }
  return res.json()
}
