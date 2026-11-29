import { useEffect, useState } from 'react'
import { api } from '../../services/admin.js'

const inp = 'mt-1 w-full border-2 border-plum/40 bg-white p-2 font-normal'

function Form({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault(); setError('')
    const body = { title: f.title, kind: f.kind, category: f.category || null, summary: f.summary || null, body: f.body || null }
    try { onSave(await (f.id ? api('PUT', `/articles/${f.id}`, body) : api('POST', '/articles', body))) } catch (err) { setError(err.message) }
  }
  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl bg-white p-5">
      <h2 className="text-2xl">{f.id ? 'Edit article' : 'New article'}</h2>
      <label className="block text-base font-bold">Title<input className={inp} value={f.title} onChange={set('title')} required /></label>
      <label className="block text-base font-bold">Section
        <select className={inp} value={f.kind} onChange={set('kind')}><option value="legal">Know your rights</option><option value="health">Health</option><option value="safety">Safety</option><option value="guide">Resources</option></select></label>
      <label className="block text-base font-bold">Category<input className={inp} value={f.category ?? ''} onChange={set('category')} /></label>
      <label className="block text-base font-bold">Summary<textarea className={inp} rows="2" value={f.summary ?? ''} onChange={set('summary')} /></label>
      <label className="block text-base font-bold">Body (Markdown)<textarea className={`${inp} font-mono text-sm`} rows="18" value={f.body ?? ''} onChange={set('body')} /></label>
      {error && <p className="border-l-4 border-alert p-3 text-base" role="alert">{error}</p>}
      <div className="flex gap-3 font-bold"><button className="bg-plum px-5 py-2 text-white">Save</button><button type="button" onClick={onCancel} className="border-2 border-plum px-5 py-2 text-plum">Cancel</button></div>
    </form>
  )
}

export default function Articles({ me }) {
  const [rows, setRows] = useState([])
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const load = () => api('GET', '/articles').then(setRows).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  const act = (id, what) => api('POST', `/articles/${id}/${what}`).then(load).catch((e) => setError(e.message))
  const open = (id) => api('GET', `/articles/${id}`).then(setEdit).catch((e) => setError(e.message))
  const reviewer = me.role !== 'editor'
  if (edit) return <Form initial={edit} onCancel={() => setEdit(null)} onSave={() => { setEdit(null); load() }} />
  return (
    <div>
      <button onClick={() => setEdit({ title: '', kind: 'legal', category: '', summary: '', body: '' })} className="mb-4 bg-plum px-5 py-2 font-bold text-white">New article</button>
      {error && <p className="mb-3 border-l-4 border-alert bg-white p-3 text-base" role="alert">{error}</p>}
      <ul className="space-y-3">{rows.map((a) => (
        <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
          <div><p className="font-bold">{a.title}</p>
            <p className="text-base">{a.kind} · {a.status === 'published' ? `Published, reviewed ${a.last_reviewed_at} by ${a.reviewed_by}` : 'Draft'}</p></div>
          <div className="flex gap-4 text-base font-bold">
            <button className="text-plum underline" onClick={() => open(a.id)}>Edit</button>
            {reviewer && (a.status === 'published'
              ? <button className="text-alert underline" onClick={() => act(a.id, 'unpublish')}>Unpublish</button>
              : <button className="text-teal underline" onClick={() => act(a.id, 'publish')}>Publish</button>)}
          </div>
        </li>))}</ul>
    </div>
  )
}
