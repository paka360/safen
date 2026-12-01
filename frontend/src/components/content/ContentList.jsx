import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate, getArticles } from '../../services/api.js'
import PageHeader, { TONES } from '../layout/PageHeader.jsx'
import HelpBlock from './HelpBlock.jsx'

const GROUPS = { start: 'Start here', about: 'About this page', law: 'Ghanaian laws', international: 'International commitments', 'what you can do': 'What you can do', reporting: 'Reporting and getting help' }

export default function ContentList({ kind, base, title, intro, tone }) {
  const [res, setRes] = useState(null)
  const [error, setError] = useState(false)
  const [q, setQ] = useState('')
  useEffect(() => { getArticles(kind).then(setRes).catch(() => setError(true)) }, [kind])

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = (res?.data ?? []).filter((a) => !needle || `${a.title} ${a.summary ?? ''}`.toLowerCase().includes(needle))
    const out = new Map()
    list.forEach((a) => { const g = GROUPS[a.category] ?? ''; out.set(g, [...(out.get(g) ?? []), a]) })
    return [...out.entries()]
  }, [res, q])
  const total = res?.data.length ?? 0

  return (
    <>
      <PageHeader tone={tone} title={title} intro={intro} />
      <div className="mx-auto max-w-3xl px-5 py-6">
        {res?.stale && <p className="mb-4 rounded-xl border-l-4 border-terracotta bg-white p-3 text-base" role="status">No connection. Showing the copy saved on {formatDate(res.at)}.</p>}
        {error ? <p className="text-base" role="alert">This page could not be loaded. Check your connection and refresh.</p>
          : res === null ? <p className="text-base" role="status">Loading…</p>
          : total === 0 ? <p className="rounded-xl border-l-4 border-gold bg-white p-4 text-base">Nothing has been published here yet. Content is added only after it has been checked.</p>
          : <>
            {total > 7 && (
              <label className="mb-5 block text-base font-bold">Search these guides
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal" />
              </label>)}
            {groups.length === 0 && <p className="text-base" role="status">No guides match “{q}”.</p>}
            {groups.map(([group, items]) => (
              <section key={group} className="mb-8">
                {group && <h2 className="mb-3 text-xl">{group}</h2>}
                <ul className="space-y-3">{items.map((a) => (
                  <li key={a.slug}>
                    <Link to={`${base}/${a.slug}`} className={`block rounded-2xl border-l-8 bg-white p-4 shadow-sm active:bg-sage ${TONES[tone][1]}`}>
                      <span className="font-display text-lg font-bold">{a.title}</span>
                      {a.status !== 'published' && <span className="ml-2 rounded-full bg-[#FAEEDA] px-2 text-sm font-bold text-[#633806]">Draft</span>}
                      {a.summary && <span className="mt-1 line-clamp-3 block text-base">{a.summary}</span>}
                      {a.last_reviewed_at && <span className="mt-1 block text-sm text-ink/70">Last reviewed {formatDate(a.last_reviewed_at)}</span>}
                    </Link>
                  </li>))}</ul>
              </section>))}
          </>}
        <HelpBlock />
      </div>
    </>
  )
}
