import { Link } from 'react-router-dom'
import { HeartPulse, Home as HomeIcon, MessageCircle, Scale } from 'lucide-react'
import { useLowData } from '../context/LowData.jsx'

const TRIAGE = [
  ['/emergency', HomeIcon, 'bg-terracotta text-white', 'Emergency shelter & aid', 'Find organisations that offer shelter, counselling and urgent help.'],
  ['/health', HeartPulse, 'bg-forest text-white', 'Health & wellness', 'Clear, trusted information about your body, your health and getting care.'],
  ['/rights', Scale, 'bg-gold text-on-gold', 'Legal & workplace rights', 'What the law says in Ghana, explained in plain English.'],
]
const FAQ = [
  ['Do I need an account?', 'No. Every page works without signing up or logging in.'],
  ['Is this legal or medical advice?', 'No. It is general information. A lawyer or health professional can advise on your situation.'],
  ['Who can I contact right now?', 'Open Community Network to see organisations and how to reach them.'],
]

export default function Home() {
  const { lowData } = useLowData()
  return (
    <>
      <section className={`mx-auto grid max-w-6xl items-center gap-10 px-5 py-8 md:py-16 ${lowData ? '' : 'md:grid-cols-2'}`}>
        <div>
          <h1 className="text-4xl md:text-5xl">You deserve to feel safe. Help is here, and you set the pace.</h1>
          <p className="mt-5 max-w-prose">Find who to contact, understand your rights and get health information, all free, private and without an account. Take what helps and leave the rest.</p>
          <div className="mt-8 flex flex-col gap-3 font-bold sm:flex-row">
            <Link to="/emergency" className="rounded-xl bg-gold px-7 py-4 text-center text-on-gold">Get immediate help</Link>
            <Link to="/resources" className="rounded-xl border-2 border-ink px-7 py-4 text-center text-ink">Explore resources</Link>
          </div>
        </div>
        {!lowData && (
          <div className="mx-auto flex aspect-[4/5] w-full max-w-[15rem] md:max-w-sm items-center justify-center rounded-b-3xl rounded-t-[999px] border-4 border-white bg-sage shadow-lg">
            <img src="/brand/emblem-360.webp" srcSet="/brand/emblem-360.webp 360w, /brand/emblem-600.webp 600w" sizes="(min-width: 768px) 24rem, 15rem" width="360" height="360" decoding="async" alt="The SAFEN emblem: a woman, a bird and an open hand within leaves" className="w-4/5" />
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8" aria-labelledby="start">
        <h2 id="start" className="mb-6 text-3xl">Where would you like to start?</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {TRIAGE.map(([to, Icon, tone, title, text]) => (
            <Link key={to} to={to} className="flex items-center gap-4 rounded-2xl border border-forest/20 bg-white/90 p-4 shadow-sm hover:border-gold md:block md:bg-white/70 md:p-6 md:backdrop-blur-[8px]">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full md:mb-4 ${tone}`}><Icon aria-hidden="true" /></span>
              <span><h3 className="text-lg md:text-xl">{title}</h3>
              <p className="mt-1 text-base">{text}</p></span>
            </Link>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sage p-6">
          <p className="max-w-prose font-bold">Not sure where to start? Ask a question and the assistant will point you to checked information.</p>
          <Link to="/assistant" className="flex items-center gap-2 rounded-xl bg-gold px-6 py-3 font-bold text-on-gold"><MessageCircle size={18} aria-hidden="true" />Ask the assistant</Link>
        </div>
      </section>

      <section className="mt-8 bg-sage/80" aria-labelledby="faq">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <h2 id="faq" className="mb-4 text-3xl">Common questions</h2>
          <div className="max-w-3xl space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-xl border-l-4 border-gold bg-white p-4">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-2 max-w-prose">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
