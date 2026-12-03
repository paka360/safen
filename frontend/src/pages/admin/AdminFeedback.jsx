import { useEffect, useState } from 'react'
import { api } from '../../services/admin.js'

export default function AdminFeedback() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const load = () => api('GET', '/feedback').then(setRows).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  const remove = (id) => api('DELETE', `/feedback/${id}`).then(load).catch((e) => setError(e.message))
  return (
    <div>
      <p className="mb-4 text-base">Anonymous messages from visitors. We cannot reply to them. Delete a message once you have dealt with it. Wrong numbers or details should be fixed in Organisations, then verified again.</p>
      {error && <p className="mb-3 border-l-4 border-alert bg-white p-3 text-base" role="alert">{error}</p>}
      {rows === null ? <p className="text-base" role="status">Loading…</p>
        : rows.length === 0 ? <p className="text-base">No messages yet.</p>
        : <ul className="space-y-3">{rows.map((f) => (
          <li key={f.id} className="rounded-2xl bg-white p-4">
            <p className="text-base text-ink/70">{new Date(f.created_at).toLocaleString('en-GB')}{f.page ? ` · About: ${f.page}` : ''}</p>
            <p className="mt-1 whitespace-pre-wrap text-base">{f.message}</p>
            <button className="mt-2 text-base font-bold text-alert underline" onClick={() => remove(f.id)}>Delete</button>
          </li>))}</ul>}
    </div>
  )
}
