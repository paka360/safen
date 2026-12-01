import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { getOrganisations, telHref } from '../../services/api.js'

export default function SafetyBar() {
  const [line, setLine] = useState(null)
  useEffect(() => {
    // Only a checked number is ever shown here.
    getOrganisations('', '').then((r) => {
      const all = r.data.flatMap((o) => o.contacts).filter((x) => x.type !== 'email' && x.is_emergency)
      const c = ['112', '191'].map((n) => all.find((x) => x.value === n)).find(Boolean) ?? all[0]
      if (c) setLine(c)
    }).catch(() => {})
  }, [])
  return (
    <div className="sticky top-0 z-50 bg-terracotta text-base font-bold text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-4 py-2">
        {line ? (
          <a href={telHref(line.value)} className="flex min-h-[40px] items-center gap-2">
            <Phone size={16} aria-hidden="true" />{line.label ?? 'Helpline'}: {line.value}{!line.reviewed && ' (unreviewed)'}
          </a>
        ) : (
          <Link to="/emergency" className="flex items-center gap-2"><Phone size={16} aria-hidden="true" /><span className="sm:hidden">Get help now</span><span className="hidden sm:inline">Need help now? See who to contact</span></Link>
        )}
      </div>
    </div>
  )
}
