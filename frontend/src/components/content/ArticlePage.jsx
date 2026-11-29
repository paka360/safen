import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft } from 'lucide-react'
import { formatDate, getArticle } from '../../services/api.js'
import { TONES } from '../layout/PageHeader.jsx'
import HelpBlock from './HelpBlock.jsx'

const NOTE = {
  legal: 'This is general information, not legal advice. A lawyer can advise on your situation.',
  health: 'This is general information, not medical advice. A health professional can advise on your situation.',
}
const PROSE = 'break-words [&_a]:font-semibold [&_a]:underline [&_a]:decoration-gold [&_a]:decoration-2 [&_blockquote]:border-l-4 [&_blockquote]:border-gold [&_blockquote]:pl-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:text-xl [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 space-y-4'
const md = { a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }

export default function ArticlePage({ kind, base, backLabel, tone }) {
  const { slug } = useParams()
  const [res, setRes] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => { setRes(null); setError(false); getArticle(slug).then(setRes).catch(() => setError(true)) }, [slug])
  const a = res?.data
  return (
    <>
      <div className={`h-2 ${TONES[tone][0].split(' ')[0]}`} />
      <div className="mx-auto max-w-3xl px-5 py-6">
        <div className="flex flex-wrap items-center gap-3 text-base font-bold">
          <Link to={base} className="flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-ink px-4"><ArrowLeft size={18} aria-hidden="true" />{backLabel.replace('← ', '')}</Link>
          <a href="#help" className="flex min-h-[44px] items-center rounded-xl bg-terracotta px-4 text-white">Need help now?</a>
        </div>
        {error ? <p className="mt-6" role="alert">This page could not be found or loaded.</p>
          : !a ? <p className="mt-6" role="status">Loading…</p>
          : <article className="mt-6">
              {res.stale && <p className="mb-4 rounded-xl border-l-4 border-terracotta bg-white p-3 text-base" role="status">No connection. Showing the copy saved on {formatDate(res.at)}.</p>}
              {a.status !== 'published' && <p className="mb-4 rounded-xl border-l-4 border-gold bg-[#FAEEDA] p-3 text-base font-bold text-[#633806]">Draft: not yet reviewed by a lawyer. Do not rely on it.</p>}
              <h1 className="text-3xl md:text-4xl">{a.title}</h1>
              {a.last_reviewed_at && <p className="mt-2 text-sm text-ink/70">Last reviewed {formatDate(a.last_reviewed_at)}</p>}
              <div className={`mt-6 max-w-prose ${PROSE}`}><ReactMarkdown components={md}>{a.body ?? ''}</ReactMarkdown></div>
              {NOTE[kind] && <p className="mt-8 max-w-prose rounded-xl border-l-4 border-gold bg-sage p-4 text-base">{NOTE[kind]}</p>}
            </article>}
        <HelpBlock />
      </div>
    </>
  )
}
