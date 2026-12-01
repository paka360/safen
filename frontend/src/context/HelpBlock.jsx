import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { getOrganisations, telHref } from '../../services/api.js'

// Shown at the end of every article so help is always one step away.
export default function HelpBlock() {
  const [nums, setNums] = useState(null)
  useEffect(() => {
    getOrganisations('', '').then((r) => {
      const seen = new Set() // 112 and 191 are listed under several organisations: show each number once
      setNums(r.data.flatMap((o) => o.contacts.filter((c) => c.type !== 'email' && c.is_emergency).map((c) => ({ ...c, org: o.name })))
        .filter((c) => !seen.has(c.value) && seen.add(c.value)))
    }).catch(() => setNums([]))
  }, [])
  return (
    <aside id="help" className="mt-10 scroll-mt-16 rounded-2xl border-2 border-terracotta bg-white p-5" aria-label="Get help now">
      <h2 className="text-2xl">If you are in danger now</h2>
      {nums?.length ? (
        <ul className="mt-3 space-y-3">
          {nums.map((c) => (
            <li key={c.value}><a href={telHref(c.value)} className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-base font-bold text-white">
              <Phone size={18} aria-hidden="true" />{c.value} ({c.label ?? c.org})</a></li>
          ))}
        </ul>
      ) : <p className="mt-2 text-base">Emergency numbers will appear here once they have been checked. You can also go to the nearest police station or hospital.</p>}
      <Link to="/emergency" className="mt-4 flex min-h-[48px] items-center justify-center rounded-xl border-2 border-ink px-4 py-3 text-base font-bold">See all organisations that can help</Link>
    </aside>
  )
}
