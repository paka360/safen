import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import EmergencyButton from '../components/safety/EmergencyButton.jsx'
import SafetyBar from '../components/layout/SafetyBar.jsx'
import AdinkraBackground from '../components/layout/AdinkraBackground.jsx'
import LowDataToggle from '../components/layout/LowDataToggle.jsx'
import { SectionBand, SectionEnd, SectionRail, sectionFor } from '../components/layout/SectionMarker.jsx'

export const NAV = [
  ['/safety', 'Safety & Aid'], ['/health', 'Health Resources'],
  ['/rights', 'Know Your Rights'], ['/opportunities', 'Opportunities'], ['/emergency', 'Community Network'],
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const sec = sectionFor(pathname) // the section this page belongs to, if it is one of the main ones
  const hideFab = pathname.startsWith('/emergency') || pathname.startsWith('/assistant') // these pages have their own help controls
  const link = ({ isActive }) =>
    `block py-3 font-bold text-ink lg:py-2 ${isActive ? 'underline decoration-gold decoration-4 underline-offset-8' : ''}`
  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <AdinkraBackground />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:bg-white focus:p-2">Skip to content</a>
      <SafetyBar />
      <SectionRail sec={sec} />
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/" className="flex items-center gap-3" aria-label="SAFEN home">
            <img src="/brand/emblem-96.webp" width="48" height="48" alt="" />
            <span className="leading-none">
              <span className="block font-display text-3xl font-bold tracking-wide text-ink">SAFEN</span>
              <span className="hidden text-xs text-ink/80 sm:block">Supporting women in Ghana</span>
            </span>
          </Link>
          <nav className="hidden gap-6 text-base lg:flex" aria-label="Main">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} className={link}>{label}</NavLink>)}
          </nav>
          <button className="flex h-11 w-11 items-center justify-center lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="border-t border-ink/10 bg-paper px-5 pb-3 lg:hidden" aria-label="Main mobile">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} className={link} onClick={() => setOpen(false)}>{label}</NavLink>)}
          </nav>
        )}
      </header>
      <SectionBand sec={sec} />
      <main id="main" className={`flex-1 ${sec ? sec.tint : ''} ${hideFab ? '' : 'pb-20 md:pb-0'}`}><Outlet /></main>
      <SectionEnd sec={sec} />
      <footer className="mt-16 bg-forest px-5 py-10 text-base text-white">
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="flex items-center gap-3">
            <img src="/brand/emblem-96.webp" width="40" height="40" alt="" className="rounded-full bg-white" />
            <p className="font-display text-xl font-bold text-white">SAFEN</p>
          </div>
          <p>Safety Access Freedom and Empowerment Network. Supporting women in Ghana.</p>
          <p className="max-w-prose">This site gives general information. It is not legal or medical advice. In danger right now? Use the Emergency help button.</p>
          <LowDataToggle />
          <p className="flex flex-wrap gap-x-6 gap-y-3 font-bold [&_a]:inline-block [&_a]:py-1">
            <Link to="/resources">Resources</Link><Link to="/assistant">Ask the assistant</Link>
            <Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/feedback">Feedback</Link>
          </p>
        </div>
      </footer>
      {!hideFab && <EmergencyButton />}
    </div>
  )
}
