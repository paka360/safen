import { useEffect, useState } from 'react'
import { api } from '../../services/admin.js'
import Login from './Login.jsx'
import Orgs from './Orgs.jsx'
import Articles from './Articles.jsx'
import AdminOpportunities from './AdminOpportunities.jsx'
import AdminFeedback from './AdminFeedback.jsx'

export default function AdminApp() {
  const [me, setMe] = useState(undefined) // undefined = checking, null = signed out
  const [tab, setTab] = useState('orgs')
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    api('GET', '/me').then(setMe).catch(() => setMe(null))
    return () => m.remove()
  }, [])
  if (me === undefined) return <p className="p-8" role="status">Loading…</p>
  if (me === null) return <Login onDone={setMe} />
  const logout = () => api('POST', '/logout').finally(() => setMe(null))
  const tabCls = (t) => `px-4 py-2 font-bold ${tab === t ? 'bg-plum text-white' : 'border-2 border-plum text-plum'}`
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">SAFEN staff</h1>
        <p className="text-base">{me.email} ({me.role}) <button onClick={logout} className="ml-3 font-bold underline">Sign out</button></p>
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <button className={tabCls('orgs')} onClick={() => setTab('orgs')}>Organisations</button>
        <button className={tabCls('articles')} onClick={() => setTab('articles')}>Articles</button>
        <button className={tabCls('opps')} onClick={() => setTab('opps')}>Opportunities</button>
        <button className={tabCls('feedback')} onClick={() => setTab('feedback')}>Feedback</button>
      </div>
      {tab === 'orgs' ? <Orgs me={me} /> : tab === 'articles' ? <Articles me={me} /> : tab === 'opps' ? <AdminOpportunities me={me} /> : <AdminFeedback />}
    </div>
  )
}
