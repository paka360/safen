import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { postFeedback, telHref } from '../services/api.js'
import PageHeader from '../components/layout/PageHeader.jsx'

const KINDS = [
  ['wrong_number', 'A phone number or detail is wrong'],
  ['missing', 'Something is missing'],
  ['idea', 'An idea or comment'],
  ['suggestion', 'I want to suggest an opportunity'],
  ['scam', 'I think a listing is a scam or wrong'],
  ['other', 'Something else'],
]

export default function Feedback() {
  const [params] = useSearchParams() // links like /feedback?kind=scam&about=Title fill these in
  const [kind, setKind] = useState(KINDS.some(([v]) => v === params.get('kind')) ? params.get('kind') : '')
  const [message, setMessage] = useState('')
  const [page, setPage] = useState((params.get('about') ?? '').slice(0, 120))
  const [trap, setTrap] = useState('') // hidden field: real visitors never fill it
  const [state, setState] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!kind) return setError('Please choose what your message is about.')
    if (message.trim().length < 5) return setError('Please write a few words so we can understand.')
    setState('sending')
    try {
      await postFeedback(kind, message.trim(), page.trim(), trap)
      setState('done')
    } catch (err) {
      setError(err.message)
      setState('idle')
    }
  }

  return (
    <>
      <PageHeader tone="sage" title="Feedback" intro="Tell us what is wrong, missing or could be better. It is anonymous." />
      <div className="mx-auto max-w-3xl px-5 py-6">
        {state === 'done' ? (
          <div className="rounded-2xl border-l-8 border-forest bg-white p-5 text-base" role="status">
            <p className="font-display text-xl font-bold">Thank you</p>
            <p className="mt-2">Your message was sent. We read every message. We cannot reply, because we do not know who sent it.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="mb-4 rounded-xl border-l-4 border-terracotta bg-white p-4 text-base">
              Please do not write your name, phone number or details about your own situation here.
              We cannot reply or send help. If you need help now, call <a className="font-bold underline" href={telHref('112')}>112</a>.
            </p>

            <fieldset className="mb-5">
              <legend className="mb-2 text-base font-bold">What is your message about?</legend>
              <div className="space-y-2">
                {KINDS.map(([value, label]) => (
                  <label key={value} className="flex min-h-[48px] items-center gap-3 rounded-xl border-2 border-ink/30 bg-white p-3 text-base">
                    <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="h-5 w-5" />
                    {label}
                  </label>))}
              </div>
            </fieldset>

            {kind === 'scam' && <p className="mb-5 rounded-xl border-l-4 border-gold bg-white p-4 text-base">Do not pay anything or send documents to the person who contacted you. Tell us what the listing asked you to do. If you are in danger, call 112.</p>}
            {kind === 'suggestion' && <p className="mb-5 rounded-xl border-l-4 border-gold bg-white p-4 text-base">Please include the organisation's name, what it offers, the deadline and its official website. Do not send a private person's phone number. Our team checks it before it is shown.</p>}

            <label className="mb-5 block text-base font-bold">Your message
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} maxLength={1500}
                className="mt-1 w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal" />
              <span className="block text-sm font-normal text-ink/70">{message.length} of 1500 characters</span>
            </label>

            <label className="mb-5 block text-base font-bold">Which page or organisation is this about? <span className="font-normal">(optional)</span>
              <input type="text" value={page} onChange={(e) => setPage(e.target.value)} maxLength={120}
                className="mt-1 min-h-[48px] w-full rounded-xl border-2 border-ink/30 bg-white p-3 font-normal" />
            </label>

            {/* Honeypot: hidden from people and screen readers */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
              <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
            </div>

            {error && <p className="mb-4 text-base font-bold text-terracotta" role="alert">{error}</p>}
            <button type="submit" disabled={state === 'sending'}
              className="min-h-[52px] rounded-xl bg-ink px-6 text-base font-bold text-white disabled:opacity-60">
              {state === 'sending' ? 'Sending…' : 'Send feedback'}
            </button>
          </form>)}
      </div>
    </>
  )
}
