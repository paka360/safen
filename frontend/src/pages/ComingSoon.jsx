import { Link } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader.jsx'

export default function ComingSoon({ title, text, expected }) {
  return (
    <>
      <PageHeader tone="sage" title={title} intro={text} />
      <div className="mx-auto max-w-3xl px-5 py-6">
        <p className="rounded-xl border-l-4 border-gold bg-white p-4 text-base">
          <strong>Not available yet.</strong> {expected} In the meantime, <Link to="/emergency" className="font-bold underline">find organisations to contact</Link>.
        </p>
      </div>
    </>
  )
}
