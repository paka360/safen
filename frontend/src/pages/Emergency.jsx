import { useEffect, useState } from 'react'
import { formatDate, getCategories, getOrganisations } from '../services/api.js'
import PageHeader from '../components/layout/PageHeader.jsx'
import OrgCard from '../components/directory/OrgCard.jsx'

export default function Emergency() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [categories, setCategories] = useState([])
  const [orgs, setOrgs] = useState(null)
  const [meta, setMeta] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => { getCategories().then((r) => setCategories(r.data)).catch(() => {}) }, [attempt])

  useEffect(() => {
    let cancelled = false
    const t = setTimeout(() => {
      setError(false)
      getOrganisations(q.trim(), cat)
        .then((r) => { if (!cancelled) { setOrgs(r.data); setMeta({ at: r.at, stale: r.stale }) } })
        .catch(() => !cancelled && setError(true))
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [q, cat, attempt])

  return (
    <>
    <PageHeader tone="terracotta" title="Emergency help and community network" intro="Organisations that support women in Ghana. Contact details appear here only after a reviewer has checked them." />
    <div className="mx-auto max-w-3xl px-5 py-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-base font-bold">Search by name
          <input value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal" />
        </label>
        <label className="block text-base font-bold">Type of help
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal">
            <option value="">All types</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
      </div>
      {error ? (
        <p className="mt-6 border-l-4 border-alert bg-white p-4 text-base" role="alert">
          The list could not be loaded. Check your connection, then <button className="font-bold underline" onClick={() => setAttempt(attempt + 1)}>try again</button>.
        </p>
      ) : orgs === null ? (
        <p className="mt-6 text-base" role="status">Loading…</p>
      ) : (
        <>
          {meta?.stale && <p className="mt-4 border-l-4 border-alert bg-white p-3 text-base" role="status">No connection. Showing the copy saved on {formatDate(meta.at)}. Details may be out of date.</p>}
          <p className="mt-4 text-base" role="status">{orgs.length} organisation{orgs.length === 1 ? '' : 's'} shown{meta && !meta.stale ? `. Updated ${formatDate(meta.at)}.` : ''}</p>
          <div className="mt-3 grid gap-4">{orgs.map((o) => <OrgCard key={o.slug} org={o} />)}</div>
        </>
      )}
    </div>
    </>
  )
}
