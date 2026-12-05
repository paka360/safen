import { Link } from 'react-router-dom'
import { BookOpen, HeartPulse, Scale, ShieldCheck, Sprout, Users } from 'lucide-react'

// One identity per main section: colour, icon, pattern and a tint. Shown as a side rail, a band under the
// header and a "You are in" panel at the bottom, so a visitor always knows where she is, even after scrolling.
// Class names are written out in full on purpose (Tailwind only keeps classes it can find in the source).
export const SECTIONS = [
  { key: 'safety', path: '/safety', label: 'Safety & Aid', Icon: ShieldCheck, pattern: 'zigzag', bg: 'bg-gold', fg: 'text-ink', mark: 'text-ink/30', tint: 'bg-gold/10' },
  { key: 'health', path: '/health', label: 'Health Resources', Icon: HeartPulse, pattern: 'cross', bg: 'bg-forest', fg: 'text-white', mark: 'text-white/35', tint: 'bg-forest/10' },
  { key: 'rights', path: '/rights', label: 'Know Your Rights', Icon: Scale, pattern: 'pillars', bg: 'bg-ink', fg: 'text-white', mark: 'text-white/30', tint: 'bg-ink/5' },
  { key: 'opportunities', path: '/opportunities', label: 'Opportunities', Icon: Sprout, pattern: 'steps', bg: 'bg-plum', fg: 'text-white', mark: 'text-white/35', tint: 'bg-plum/10' },
  { key: 'resources', path: '/resources', label: 'Resources', Icon: BookOpen, pattern: 'waves', bg: 'bg-teal', fg: 'text-white', mark: 'text-white/35', tint: 'bg-teal/10' },
  { key: 'emergency', path: '/emergency', label: 'Community Network', Icon: Users, pattern: 'chevrons', bg: 'bg-terracotta', fg: 'text-white', mark: 'text-white/35', tint: 'bg-terracotta/10' },
]

export const sectionFor = (pathname) => SECTIONS.find((s) => pathname === s.path || pathname.startsWith(`${s.path}/`)) ?? null

// Each section gets its own repeating shape.
const TILES = {
  zigzag: { w: 24, node: <polyline points="0,20 6,8 12,20 18,8 24,20" fill="none" stroke="currentColor" strokeWidth="2.5" /> },
  cross: { w: 22, node: <path d="M11 8v12M5 14h12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /> },
  pillars: { w: 14, node: <rect x="5" y="2" width="4" height="24" fill="currentColor" /> },
  steps: { w: 28, node: <polyline points="0,26 7,26 7,18 14,18 14,10 21,10 21,2 28,2" fill="none" stroke="currentColor" strokeWidth="2.5" /> },
  waves: { w: 28, node: <path d="M0 14Q7 4 14 14T28 14" fill="none" stroke="currentColor" strokeWidth="2.5" /> },
  chevrons: { w: 20, node: <polyline points="0,9 10,19 20,9" fill="none" stroke="currentColor" strokeWidth="2.5" /> },
}

function Pattern({ sec, uid, className = '' }) {
  const t = TILES[sec.pattern]
  const id = `pat-${sec.key}-${uid}`
  return (
    <svg aria-hidden="true" focusable="false" width="100%" height="28" className={`${sec.mark} ${className}`}>
      <defs><pattern id={id} width={t.w} height="28" patternUnits="userSpaceOnUse">{t.node}</pattern></defs>
      <rect width="100%" height="28" fill={`url(#${id})`} />
    </svg>
  )
}

// Thin colour strip down the left edge: visible all the way down the page.
export function SectionRail({ sec }) {
  if (!sec) return null
  return <div aria-hidden="true" className={`pointer-events-none fixed inset-y-0 left-0 z-40 w-1.5 ${sec.bg}`} />
}

// Under the header: section icon and name, then the section's own pattern.
export function SectionBand({ sec }) {
  if (!sec) return null
  const { Icon } = sec
  return (
    <div className={`${sec.bg} ${sec.fg}`}>
      <div className="mx-auto flex h-11 max-w-6xl items-center gap-3 px-5">
        <span className="flex shrink-0 items-center gap-2 text-base font-bold"><Icon size={20} aria-hidden="true" />{sec.label}</span>
        <Pattern sec={sec} uid="top" className="min-w-0 flex-1" />
      </div>
    </div>
  )
}

// End of the page: where you are, the other sections, and a way back up.
export function SectionEnd({ sec }) {
  if (!sec) return null
  const { Icon } = sec
  return (
    <section aria-labelledby="you-are-here" className={`mt-12 ${sec.bg} ${sec.fg}`}>
      <Pattern sec={sec} uid="end" />
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-5 md:pb-10">
        <p className="text-base">You are in</p>
        <h2 id="you-are-here" className="mt-1 flex items-center gap-3 font-display text-3xl font-bold">
          <Icon size={30} aria-hidden="true" />{sec.label}
        </h2>
        <p className="mt-6 text-base font-bold">Go to another section</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {SECTIONS.filter((s) => s.key !== sec.key).map((s) => (
            <li key={s.key}>
              <Link to={s.path} className="flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-base font-bold text-ink">
                <span aria-hidden="true" className={`h-3 w-3 rounded-full ${s.bg}`} />{s.label}
              </Link>
            </li>))}
        </ul>
        <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="mt-5 min-h-[44px] text-base font-bold underline">Back to top</button>
      </div>
    </section>
  )
}
