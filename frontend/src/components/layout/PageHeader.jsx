// Each section gets its own colour so people always know where they are.
export const TONES = {
  ink: ['bg-ink text-white', 'border-ink'],
  forest: ['bg-forest text-white', 'border-forest'],
  gold: ['bg-gold text-on-gold', 'border-gold'],
  sage: ['bg-sage text-ink', 'border-forest'],
  terracotta: ['bg-terracotta text-white', 'border-terracotta'],
}

export default function PageHeader({ tone = 'sage', title, intro }) {
  return (
    <section className={TONES[tone][0]}>
      <div className="mx-auto max-w-3xl px-5 py-7 md:py-10">
        <h1 className="!text-inherit text-3xl md:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-prose text-base md:text-lg">{intro}</p>}
      </div>
    </section>
  )
}
