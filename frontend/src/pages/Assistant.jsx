import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Send } from 'lucide-react'
import { postChat, telHref } from '../services/api.js'
import PageHeader from '../components/layout/PageHeader.jsx'

const SUGGESTED = [
  'What constitutes sexual harassment?',
  'How do I report domestic violence in Ghana?',
  'What should I do if someone is blackmailing me online?',
  'What are my rights if I experience workplace harassment?',
  'Where can I get legal assistance?',
  'How do I recognise financial abuse?',
]
const BASE = { legal: '/rights', health: '/health', safety: '/safety', guide: '/resources' }
const href = (s) => (s.kind === 'organisation' ? '/emergency' : `${BASE[s.kind]}/${s.slug}`)

function Emergency({ e }) {
  return (
    <div className="rounded-2xl border-2 border-terracotta bg-white p-4" role="alert">
      <p className="font-bold">{e.message}</p>
      {e.numbers.length > 0 && (
        <ul className="mt-3 space-y-2">{e.numbers.map((n) => (
          <li key={n.value}><a href={telHref(n.value)} className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-base font-bold text-white">
            <Phone size={18} aria-hidden="true" />{n.value} ({n.label})</a></li>))}</ul>)}
    </div>
  )
}

export default function Assistant() {
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }) }, [msgs, busy])

  const send = async (q) => {
    const message = q.trim()
    if (!message || busy) return
    setError(''); setText(''); setBusy(true)
    const history = msgs.slice(-6).map((m) => ({ role: m.role, content: m.content }))
    setMsgs((m) => [...m, { role: 'user', content: message }])
    try {
      const r = await postChat(message, history)
      setMsgs((m) => [...m, { role: 'assistant', content: r.answer, sources: r.sources, emergency: r.emergency, truncated: r.truncated }])
    } catch (e) { setError(navigator.onLine ? e.message : 'You are offline. The assistant needs an internet connection.') }
    setBusy(false)
  }

  return (
    <>
      <PageHeader tone="sage" title="Ask the assistant" intro="Plain answers about your rights, abuse and harassment, health, and where to find help. It only uses information that has been checked." />
      <div className="mx-auto max-w-3xl px-5 pt-5">
        <Link to="/emergency" className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-base font-bold text-white"><Phone size={18} aria-hidden="true" />In danger? Get emergency help</Link>
        <p className="mt-4 text-base">I am not a lawyer, doctor or emergency service. Your messages are not saved by this site, but they are sent to an AI service to write the reply, so please do not type your name, phone number or address. <Link to="/privacy" className="font-bold underline">Privacy</Link></p>

        <div className="mt-5 space-y-4 pb-4" aria-live="polite">
          {msgs.length === 0 && (
            <div>
              <p className="mb-3 font-bold">Hello. What would you like to know? Tap a question or write your own.</p>
              <ul className="space-y-2">{SUGGESTED.map((q) => (
                <li key={q}><button onClick={() => send(q)} className="min-h-[56px] w-full rounded-xl border-2 border-forest/40 bg-white p-4 text-left text-base">{q}</button></li>))}</ul>
            </div>)}
          {msgs.map((m, i) => m.role === 'user'
            ? <p key={i} className="ml-10 rounded-2xl rounded-br-sm bg-ink p-4 text-white">{m.content}</p>
            : <div key={i} className="mr-4 space-y-3">
                {m.emergency && <Emergency e={m.emergency} />}
                <div className="whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-forest/20 bg-white p-4">{m.content}</div>
                {m.truncated && i === msgs.length - 1 && (
                  <p className="text-base">This answer was cut short. <button onClick={() => send('Please continue.')} className="min-h-[44px] font-bold underline">Continue</button></p>)}
                {m.sources?.length > 0 && (
                  <p className="text-base">Sources: {m.sources.map((s) => <Link key={s.n} to={href(s)} className="mr-3 inline-block py-1 font-bold underline decoration-gold decoration-2">[{s.n}] {s.title}</Link>)}</p>)}
              </div>)}
          {busy && <p className="text-base" role="status">Thinking…</p>}
          {error && <p className="rounded-xl border-l-4 border-terracotta bg-white p-3 text-base" role="alert">{error}</p>}
          <div ref={end} />
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="sticky bottom-0 border-t border-ink/10 bg-paper px-5 py-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto max-w-3xl">
          <label className="sr-only" htmlFor="q">Your question</label>
          <div className="flex items-end gap-2">
            <textarea id="q" rows="2" maxLength={1000} value={text} placeholder="Write your question" onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text) } }}
              className="min-h-[56px] flex-1 rounded-xl border-2 border-ink/30 bg-white p-3" />
            <button aria-label="Send" disabled={busy || !text.trim()} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gold text-on-gold disabled:opacity-50"><Send aria-hidden="true" /></button>
          </div>
          {msgs.length > 0 && <button type="button" onClick={() => { setMsgs([]); setError('') }} className="mt-2 min-h-[44px] text-base font-bold underline">Clear conversation</button>}
        </div>
      </form>
    </>
  )
}
