import { useEffect, useState } from 'react'
import { api } from '../../services/admin.js'
import { getCategories } from '../../services/api.js'

const EMPTY = { name: '', category_slug: '', description: '', services: '', address: '', region: '', website: '', hours: '', latitude: null, longitude: null, is_active: true, contacts: [] }
const inp = 'mt-1 w-full border-2 border-plum/40 bg-white p-2 font-normal'

function Form({ initial, cats, onSave, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial, category_slug: initial.category_slug ?? '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const setC = (i, k, v) => setF({ ...f, contacts: f.contacts.map((c, j) => (j === i ? { ...c, [k]: v } : c)) })
  const save = async (e) => {
    e.preventDefault(); setError('')
    const clean = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === '' ? null : v]))
    clean.contacts = f.contacts.map((c) => ({ ...c, label: c.label || null }))
    try { onSave(await (initial.id ? api('PUT', `/organisations/${initial.id}`, clean) : api('POST', '/organisations', clean))) } catch (err) { setError(err.message) }
  }
  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl bg-white p-5">
      <h2 className="text-2xl">{initial.id ? 'Edit organisation' : 'New organisation'}</h2>
      <p className="text-base">Saving removes verification. A reviewer must verify the details again.</p>
      {[['name', 'Name'], ['description', 'Description'], ['services', 'Good to know (shown on the card)'], ['address', 'Address'], ['region', 'Region'], ['website', 'Website (https://…)'], ['hours', 'Hours']].map(([k, label]) => (
        <label key={k} className="block text-base font-bold">{label}<input className={inp} value={f[k] ?? ''} onChange={set(k)} required={k === 'name'} /></label>))}
      <label className="block text-base font-bold">Type of help
        <select className={inp} value={f.category_slug} onChange={set('category_slug')}><option value="">None</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
      <label className="flex items-center gap-2 text-base font-bold"><input type="checkbox" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} />Show in directory</label>
      <fieldset className="space-y-2 border-t pt-3"><legend className="font-bold">Contacts</legend>
        {f.contacts.map((c, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[8rem_1fr_1fr_auto_auto]">
            <select className={inp} value={c.type} onChange={(e) => setC(i, 'type', e.target.value)} aria-label="Contact type"><option value="phone">Phone</option><option value="hotline">Hotline</option><option value="email">Email</option></select>
            <input className={inp} value={c.value} onChange={(e) => setC(i, 'value', e.target.value)} aria-label="Number or email" required />
            <input className={inp} value={c.label ?? ''} onChange={(e) => setC(i, 'label', e.target.value)} aria-label="Label" placeholder="Label" />
            <label className="flex items-center gap-1 text-base"><input type="checkbox" checked={c.is_emergency} onChange={(e) => setC(i, 'is_emergency', e.target.checked)} />Emergency</label>
            <button type="button" className="font-bold text-alert underline" onClick={() => setF({ ...f, contacts: f.contacts.filter((_, j) => j !== i) })}>Remove</button>
          </div>))}
        <button type="button" className="font-bold text-plum underline" onClick={() => setF({ ...f, contacts: [...f.contacts, { type: 'phone', value: '', label: '', is_emergency: false }] })}>Add contact</button>
      </fieldset>
      {error && <p className="border-l-4 border-alert p-3 text-base" role="alert">{error}</p>}
      <div className="flex gap-3 font-bold"><button className="bg-plum px-5 py-2 text-white">Save</button><button type="button" onClick={onCancel} className="border-2 border-plum px-5 py-2 text-plum">Cancel</button></div>
    </form>
  )
}

export default function Orgs({ me }) {
  const [rows, setRows] = useState([])
  const [cats, setCats] = useState([])
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const load = () => api('GET', '/organisations').then(setRows).catch((e) => setError(e.message))
  useEffect(() => { load(); getCategories().then((r) => setCats(r.data)).catch(() => {}) }, [])
  const act = (id, what) => api('POST', `/organisations/${id}/${what}`).then(load).catch((e) => setError(e.message))
  const reviewer = me.role !== 'editor'
  if (edit) return <Form initial={edit} cats={cats} onCancel={() => setEdit(null)} onSave={() => { setEdit(null); load() }} />
  return (
    <div>
      <button onClick={() => setEdit({})} className="mb-4 bg-plum px-5 py-2 font-bold text-white">New organisation</button>
      {error && <p className="mb-3 border-l-4 border-alert bg-white p-3 text-base" role="alert">{error}</p>}
      <ul className="space-y-3">{rows.map((o) => (
        <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
          <div><p className="font-bold">{o.name}{!o.is_active && ' (hidden)'}</p>
            <p className="text-base">{o.review_status === 'verified' ? `Verified ${o.verified_at} by ${o.verified_by}` : 'Not verified'}</p></div>
          <div className="flex gap-4 text-base font-bold">
            <button className="text-plum underline" onClick={() => setEdit(o)}>Edit</button>
            {reviewer && (o.review_status === 'verified'
              ? <button className="text-alert underline" onClick={() => act(o.id, 'unverify')}>Remove verification</button>
              : <button className="text-teal underline" onClick={() => act(o.id, 'verify')}>Mark as verified</button>)}
          </div>
        </li>))}</ul>
    </div>
  )
}
