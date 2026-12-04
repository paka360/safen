import { useEffect, useState } from 'react'
import { api } from '../../services/admin.js'

const EMPTY = { title: '', organiser: '', category: 'scholarship', summary: '', who_can_apply: '', apply_url: '', how_to_apply: '', no_fee_confirmed: false, location: '', deadline: '', is_active: true }
const inp = 'mt-1 w-full border-2 border-plum/40 bg-white p-2 font-normal'
const CATS = [['scholarship', 'Scholarships and fellowships'], ['job', 'Jobs and careers'], ['internship', 'Internships'], ['grant', 'Grants and competitions'],
  ['training', 'Training and workshops'], ['mentorship', 'Mentorship and networking'], ['business', 'Entrepreneurship and business'], ['volunteer', 'Volunteering'], ['other', 'Other']]

function Form({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault(); setError('')
    const body = {
      title: f.title, organiser: f.organiser, category: f.category, is_active: f.is_active, no_fee_confirmed: f.no_fee_confirmed,
      summary: f.summary || null, who_can_apply: f.who_can_apply || null, apply_url: f.apply_url || null, how_to_apply: f.how_to_apply || null,
      location: f.location || null, deadline: f.deadline || null,
    }
    try { onSave(await (initial.id ? api('PUT', `/opportunities/${initial.id}`, body) : api('POST', '/opportunities', body))) } catch (err) { setError(err.message) }
  }
  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl bg-white p-5">
      <h2 className="text-2xl">{initial.id ? 'Edit opportunity' : 'New opportunity'}</h2>
      <p className="text-base">Saving removes verification. A reviewer must check it again before it shows on the site. Only add opportunities from official sources and link to the organiser's own page. Use the organisation's official email or phone, never a private person's number. Check that nothing asks for a fee.</p>
      <label className="block text-base font-bold">Title<input className={inp} value={f.title} onChange={set('title')} required /></label>
      <label className="block text-base font-bold">Offered by (organisation)<input className={inp} value={f.organiser} onChange={set('organiser')} required /></label>
      <label className="block text-base font-bold">Type
        <select className={inp} value={f.category} onChange={set('category')}>{CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <label className="block text-base font-bold">Short description<textarea className={inp} rows="3" value={f.summary ?? ''} onChange={set('summary')} /></label>
      <label className="block text-base font-bold">Who can apply<textarea className={inp} rows="2" value={f.who_can_apply ?? ''} onChange={set('who_can_apply')} /></label>
      <label className="block text-base font-bold">Official page (must start with https://)<input className={inp} value={f.apply_url ?? ''} onChange={set('apply_url')} /></label>
      <label className="block text-base font-bold">How to apply (optional, e.g. "Email careers@... with the subject ...")<textarea className={inp} rows="2" value={f.how_to_apply ?? ''} onChange={set('how_to_apply')} /></label>
      <label className="flex items-center gap-2 text-base font-bold"><input type="checkbox" checked={f.no_fee_confirmed} onChange={(e) => setF({ ...f, no_fee_confirmed: e.target.checked })} />I checked with the organiser: there is no application fee</label>
      <label className="block text-base font-bold">Region or town (or "Nationwide" / "Online")<input className={inp} value={f.location ?? ''} onChange={set('location')} /></label>
      <label className="block text-base font-bold">Deadline (leave empty if none)<input type="date" className={inp} value={f.deadline ?? ''} onChange={set('deadline')} /></label>
      <label className="flex items-center gap-2 text-base font-bold"><input type="checkbox" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} />Show on the site</label>
      {error && <p className="border-l-4 border-alert p-3 text-base" role="alert">{error}</p>}
      <div className="flex gap-3 font-bold"><button className="bg-plum px-5 py-2 text-white">Save</button><button type="button" onClick={onCancel} className="border-2 border-plum px-5 py-2 text-plum">Cancel</button></div>
    </form>
  )
}

export default function AdminOpportunities({ me }) {
  const [rows, setRows] = useState([])
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null) // id waiting for a second click on Delete
  const load = () => api('GET', '/opportunities').then(setRows).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  const act = (id, what) => api('POST', `/opportunities/${id}/${what}`).then(load).catch((e) => setError(e.message))
  const remove = (id) => api('DELETE', `/opportunities/${id}`).then(() => { setConfirm(null); load() }).catch((e) => setError(e.message))
  const reviewer = me.role !== 'editor'
  if (edit) return <Form initial={edit} onCancel={() => setEdit(null)} onSave={() => { setEdit(null); load() }} />
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div>
      <button onClick={() => setEdit({})} className="mb-4 bg-plum px-5 py-2 font-bold text-white">New opportunity</button>
      {error && <p className="mb-3 border-l-4 border-alert bg-white p-3 text-base" role="alert">{error}</p>}
      {rows.length === 0 && <p className="text-base">No opportunities yet.</p>}
      <ul className="space-y-3">{rows.map((o) => (
        <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
          <div>
            <p className="font-bold">{o.title}{!o.is_active && ' (hidden)'}</p>
            <p className="text-base">{o.organiser} · {o.deadline ? (o.deadline < today ? `Expired ${o.deadline}` : `Deadline ${o.deadline}`) : 'No deadline'}</p>
            <p className="text-base">{o.review_status === 'verified' ? `Verified ${o.verified_at} by ${o.verified_by}` : 'Not verified, so not shown on the site'}</p>
          </div>
          <div className="flex gap-4 text-base font-bold">
            <button className="text-plum underline" onClick={() => setEdit(o)}>Edit</button>
            {reviewer && (o.review_status === 'verified'
              ? <button className="text-alert underline" onClick={() => act(o.id, 'unverify')}>Remove verification</button>
              : <button className="text-teal underline" onClick={() => act(o.id, 'verify')}>Mark as verified</button>)}
            {reviewer && (confirm === o.id
              ? <button className="text-alert underline" onClick={() => remove(o.id)}>Click again to delete</button>
              : <button className="text-alert underline" onClick={() => setConfirm(o.id)}>Delete</button>)}
          </div>
        </li>))}</ul>
    </div>
  )
}
