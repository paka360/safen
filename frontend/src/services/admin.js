// Production uses same-origin /api (Vercel forwards it to the backend). Local dev talks to port 8000.
const BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:8000')

export async function api(method, path, body) {
  const res = await fetch(`${BASE}/api/admin${path}`, {
    method, credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'safen' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.ok) return res.json()
  let msg = `Request failed (${res.status})`
  try {
    const d = (await res.json()).detail
    msg = Array.isArray(d) ? d.map((x) => `${x.loc.slice(1).join(' ')}: ${x.msg}`).join('; ') : d
  } catch { /* keep default message */ }
  const err = new Error(msg); err.status = res.status
  throw err
}
