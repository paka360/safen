import { useEffect, useMemo, useState } from 'react'
import { formatDate, getOpportunities } from '../services/api.js'
import PageHeader, { TONES } from '../components/layout/PageHeader.jsx'
import HelpBlock from '../components/content/HelpBlock.jsx'

const TONE = 'sage'
const CATEGORIES = [
  ['', 'All'],
  ['scholarship', 'Scholarships and school fees'],
  ['training', 'Skills training'],
  ['funding', 'Business funding'],
  ['job', 'Jobs'],
  ['other', 'Other'],
]
const LABEL = Object.fromEntries(CATEGORIES)

export default function Opportunities() {
  const [res, setRes] = useState(null)
  const [error, setError] = useState(false)
  const [cat, setCat] = useState('')
  useEffect(() => { getOpportunities().then(setRes).catch(() => setError(true)) }, [])

  const items = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    // A saved copy can be old, so expired listings are dropped here too.
    return (res?.data ?? []).filter((o) => (!o.deadline || o.deadline >= today) && (!cat || o.category === cat))
  }, [res, cat])

  return (
    <>
      <PageHeader tone={TONE} title="Opportunities" intro="Scholarships, training, funding and jobs for women. Each one is checked before it is shown." />
      <div className="mx-auto max-w-3xl px-5 py-6">
        <div className="mb-5 rounded-xl border-l-4 border-terracotta bg-white p-4 text-base" role="note">
          <p className="font-bold">Stay safe when you apply</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>A real opportunity never asks you to pay to apply or to be selected.</li>
            <li>Be very careful with offers to work or study abroad. Check with the Labour Department or the Legal Aid Commission before you go.</li>
            <li>Always apply on the organiser's own website. Do not send money, your ID or your bank details to someone who contacts you.</li>
          </ul>
        </div>

        {res?.stale && <p className="mb-4 rounded-xl border-l-4 border-terracotta bg-white p-3 text-base" role="status">No connection. Showing the copy saved on {formatDate(res.at)}.</p>}

        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {CATEGORIES.map(([value, label]) => (
            <button key={value} type="button" onClick={() => setCat(value)} aria-pressed={cat === value}
              className={`min-h-[44px] rounded-full border-2 px-4 text-base font-bold ${cat === value ? 'border-ink bg-ink text-white' : 'border-ink/30 bg-white'}`}>
              {label}
            </button>))}
        </div>

        {error ? <p className="text-base" role="alert">This page could not be loaded. Check your connection and refresh.</p>
          : res === null ? <p className="text-base" role="status">Loading…</p>
          : items.length === 0 ? <p className="rounded-xl border-l-4 border-gold bg-white p-4 text-base">No opportunities to show right now. They are added only after they have been checked. Please come back soon.</p>
          : <ul className="space-y-4">
            {items.map((o) => (
              <li key={o.slug} className={`rounded-2xl border-l-8 bg-white p-4 shadow-sm ${TONES[TONE][1]}`}>
                <p className="text-sm font-bold text-ink/70">{LABEL[o.category] ?? 'Other'}</p>
                <h2 className="font-display text-xl font-bold">{o.title}</h2>
                <p className="mt-1 text-base text-ink/80">Offered by {o.organiser}{o.location ? ` · ${o.location}` : ''}</p>
                {o.summary && <p className="mt-2 text-base">{o.summary}</p>}
                {o.who_can_apply && <p className="mt-2 text-base"><span className="font-bold">Who can apply: </span>{o.who_can_apply}</p>}
                <p className="mt-2 text-base font-bold">{o.deadline ? `Apply by ${formatDate(o.deadline)}` : 'No deadline listed'}</p>
                {o.apply_url && (
                  <a href={o.apply_url} target="_blank" rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[48px] items-center rounded-xl bg-ink px-5 text-base font-bold text-white">
                    Go to the official page
                  </a>)}
                {o.verified_at && <p className="mt-2 text-sm text-ink/70">Checked on {formatDate(o.verified_at)}. Details can change, so confirm on the official page.</p>}
              </li>))}
          </ul>}
        <HelpBlock />
      </div>
    </>
  )
}
