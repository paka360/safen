import { Globe, Mail, Phone } from 'lucide-react'
import { telHref } from '../../services/api.js'

const NV = <span className="italic text-ink/60">Not yet verified</span>

export default function OrgCard({ org }) {
  const phones = org.contacts.filter((c) => c.type !== 'email')
  const emails = org.contacts.filter((c) => c.type === 'email')
  const unreviewed = org.contacts.some((c) => !c.reviewed) || (org.address && !org.reviewed)
  return (
    <article className="rounded-2xl border border-forest/20 bg-white p-4 shadow-sm">
      <h3 className="text-lg">{org.name}</h3>
      {org.category && <p className="mt-1 inline-block rounded-full bg-sage px-3 text-sm font-bold text-forest">{org.category.name}</p>}
      {unreviewed && <p className="mt-2 rounded-lg bg-[#FAEEDA] px-2 py-1 text-sm font-bold text-[#633806]">Unreviewed draft: check before relying on it</p>}
      {org.description && <p className="mt-2 text-base">{org.description}</p>}
      {org.services && <p className="mt-2 rounded-lg bg-sage p-2 text-base"><strong>Good to know:</strong> {org.services}</p>}
      <dl className="mt-3 space-y-1 text-base">
        <div><dt className="inline font-bold">Address: </dt><dd className="inline">{org.address ?? NV}</dd></div>
        <div><dt className="inline font-bold">Hours: </dt><dd className="inline">{org.hours ?? NV}</dd></div>
        {!phones.length && <div><dt className="inline font-bold">Phone: </dt><dd className="inline">{NV}</dd></div>}
      </dl>
      <ul className="mt-3 space-y-2">
        {phones.map((c) => (
          <li key={c.value}>
            <a href={telHref(c.value)} className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold ${c.is_emergency ? 'bg-terracotta text-white' : 'bg-gold text-on-gold'}`}>
              <Phone size={18} aria-hidden="true" />{c.value}{c.label ? ` (${c.label})` : ''}
            </a>
          </li>
        ))}
      </ul>
      {(emails.length > 0 || org.website) && (
        <div className="mt-2 flex flex-wrap gap-2 text-base font-bold">
          {emails.map((c) => <a key={c.value} href={`mailto:${c.value}`} className="flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-ink px-3 break-all"><Mail size={16} aria-hidden="true" />{c.value}</a>)}
          {org.website && <a href={org.website} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-ink px-3"><Globe size={16} aria-hidden="true" />Website</a>}
        </div>)}
    </article>
  )
}
