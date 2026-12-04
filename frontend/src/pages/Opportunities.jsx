import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, BookOpen, Briefcase, GraduationCap, HeartHandshake, Sparkles, Store, Users } from 'lucide-react'
import { formatDate, getOpportunities } from '../services/api.js'
import PageHeader, { TONES } from '../components/layout/PageHeader.jsx'
import HelpBlock from '../components/content/HelpBlock.jsx'

const TONE = 'sage'
const CATS = {
  scholarship: ['Scholarships and fellowships', GraduationCap],
  job: ['Jobs and careers', Briefcase],
  internship: ['Internships', Briefcase],
  grant: ['Grants and competitions', Award],
  training: ['Training and workshops', BookOpen],
  mentorship: ['Mentorship and networking', Users],
  business: ['Entrepreneurship and business', Store],
  volunteer: ['Volunteering', HeartHandshake],
  other: ['Other', Sparkles],
}
const inp = 'mt-1 min-h-[48px] w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal'
const DAY = 86400000

const FAQ = [
  ['How do I apply?', 'Follow the steps on each listing. Use the organiser’s own page or email. Keep copies of everything you send and receive.'],
  ['What if I am asked to pay?', 'Do not pay and do not send your ID or bank details. A real opportunity does not charge you to apply or to be chosen. Tap "Report a problem" on the listing and tell us.'],
  ['Can I suggest an opportunity?', 'Yes. Use the feedback form and choose "I want to suggest an opportunity". Send the organisation’s name and official website. Our team checks it before it is shown.'],
  ['Does it cost anything to use this page?', 'No. You do not need to sign in, and we do not collect your personal details here.'],
]

function daysLeft(deadline) {
  const end = new Date(`${deadline}T23:59:59`)
  return Math.ceil((end - new Date()) / DAY)
}

export default function Opportunities() {
  const [res, setRes] = useState(null)
  const [error, setError] = useState(false)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [place, setPlace] = useState('')
  const [soon, setSoon] = useState(false)
  useEffect(() => { getOpportunities().then(setRes).catch(() => setError(true)) }, [])

  // A saved copy can be old, so expired listings are dropped here too.
  const live = useMemo(() => (res?.data ?? []).filter((o) => !o.deadline || daysLeft(o.deadline) >= 0), [res])
  const places = useMemo(() => [...new Set(live.map((o) => o.location).filter(Boolean))].sort(), [live])
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return live.filter((o) =>
      (!cat || o.category === cat) && (!place || o.location === place) &&
      (!soon || (o.deadline && daysLeft(o.deadline) <= 30)) &&
      (!needle || `${o.title} ${o.organiser} ${o.summary ?? ''} ${o.who_can_apply ?? ''}`.toLowerCase().includes(needle)))
  }, [live, q, cat, place, soon])

  return (
    <>
      <PageHeader tone={TONE} title="Opportunities" intro="Find support, training and career openings that can help you grow. Browse jobs, internships, scholarships, grants and programmes for women in Ghana. Our team checks each one before it is shown." />
      <div className="mx-auto max-w-3xl px-5 py-6">
        <div className="mb-5 rounded-xl border-l-4 border-terracotta bg-white p-4 text-base" role="note">
          <p className="font-bold">Stay safe when you apply</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>You should never have to pay to apply or to be chosen. If someone asks for money, it is almost certainly a scam.</li>
            <li>Check the opportunity on the organiser's own website before you share anything. Real employers use their official email, not a free Gmail or Hotmail address.</li>
            <li>Be very careful with offers to work or study abroad, or to meet someone alone. Tell someone you trust where you are going. The Labour Department or the Legal Aid Commission can help you check.</li>
            <li>Only give what is needed to apply, such as your name and email. Do not send your ID, bank or card details to someone who contacts you first.</li>
            <li>If you are under 18, ask a parent or guardian to help you check it first.</li>
          </ul>
          <p className="mt-2">Not sure about an offer? <Link className="font-bold underline" to="/feedback?kind=scam">Tell us</Link> and we will look into it.</p>
        </div>

        {res?.stale && <p className="mb-4 rounded-xl border-l-4 border-terracotta bg-white p-3 text-base" role="status">No connection. Showing the copy saved on {formatDate(res.at)}.</p>}

        {!error && res !== null && live.length > 0 && (
          <div className="mb-5 space-y-3">
            <label className="block text-base font-bold">Search
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={inp} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-base font-bold">Type
                <select value={cat} onChange={(e) => setCat(e.target.value)} className={inp}>
                  <option value="">All types</option>
                  {Object.entries(CATS).map(([v, [label]]) => <option key={v} value={v}>{label}</option>)}
                </select>
              </label>
              <label className="block text-base font-bold">Where
                <select value={place} onChange={(e) => setPlace(e.target.value)} className={inp}>
                  <option value="">Anywhere</option>
                  {places.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
            </div>
            <label className="flex min-h-[48px] items-center gap-3 text-base font-bold">
              <input type="checkbox" checked={soon} onChange={(e) => setSoon(e.target.checked)} className="h-5 w-5" />
              Only show ones closing in the next 30 days
            </label>
          </div>)}

        {error ? <p className="text-base" role="alert">This page could not be loaded. Check your connection and refresh.</p>
          : res === null ? <p className="text-base" role="status">Loading…</p>
          : live.length === 0 ? <p className="rounded-xl border-l-4 border-gold bg-white p-4 text-base">No opportunities to show right now. They are added only after they have been checked. Please come back soon.</p>
          : items.length === 0 ? <p className="rounded-xl border-l-4 border-gold bg-white p-4 text-base" role="status">Nothing matches your search. Try fewer words, or choose "All types".</p>
          : <ul className="space-y-4">
            {items.map((o) => {
              const [label, Icon] = CATS[o.category] ?? CATS.other
              const left = o.deadline ? daysLeft(o.deadline) : null
              return (
                <li key={o.slug} className={`rounded-2xl border-l-8 bg-white p-4 shadow-sm ${TONES[TONE][1]}`}>
                  <p className="flex items-center gap-2 text-sm font-bold text-ink/70"><Icon size={16} aria-hidden="true" />{label}</p>
                  <h2 className="mt-1 font-display text-xl font-bold">{o.title}</h2>
                  <p className="mt-1 text-base text-ink/80">Offered by {o.organiser}{o.location ? ` · ${o.location}` : ''}</p>
                  {o.summary && <p className="mt-2 text-base">{o.summary}</p>}
                  {o.who_can_apply && <p className="mt-2 text-base"><span className="font-bold">Who can apply: </span>{o.who_can_apply}</p>}
                  <p className="mt-2 text-base font-bold">
                    {o.deadline ? `Apply by ${formatDate(o.deadline)}` : 'No deadline listed'}
                    {left !== null && left <= 7 && <span className="ml-2 rounded-full bg-[#FAEEDA] px-2 py-0.5 text-sm text-[#633806]">{left <= 0 ? 'Closes today' : `Closes in ${left} ${left === 1 ? 'day' : 'days'}`}</span>}
                  </p>
                  {o.how_to_apply && <p className="mt-2 text-base"><span className="font-bold">How to apply: </span>{o.how_to_apply}</p>}
                  <p className="mt-2 text-base">{o.no_fee_confirmed ? 'We checked: there is no application fee.' : 'You should not have to pay to apply. If you are asked to pay, do not, and tell us.'}</p>
                  {o.apply_url && (
                    <a href={o.apply_url} target="_blank" rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[48px] items-center rounded-xl bg-ink px-5 text-base font-bold text-white">
                      Go to the official page
                    </a>)}
                  <p className="mt-3 text-sm text-ink/70">
                    {o.verified_at && <>Checked on {formatDate(o.verified_at)}. Details can change, so confirm with the organiser. </>}
                    <Link className="font-bold underline" to={`/feedback?kind=scam&about=${encodeURIComponent(o.title)}`}>Report a problem with this listing</Link>
                  </p>
                </li>)
            })}
          </ul>}

        <section className="mt-10" aria-labelledby="faq">
          <h2 id="faq" className="mb-3 text-xl">Questions</h2>
          <div className="space-y-2">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="rounded-xl bg-white p-4 text-base">
                <summary className="min-h-[32px] cursor-pointer font-bold">{question}</summary>
                <p className="mt-2">{answer}</p>
              </details>))}
          </div>
          <p className="mt-4 text-sm text-ink/70">This page is a list of opportunities from other organisations. We check each one, but we are not responsible for what they offer. We never charge you and will never ask you to pay. Always confirm the details with the organiser before you apply.</p>
        </section>

        <HelpBlock />
      </div>
    </>
  )
}
