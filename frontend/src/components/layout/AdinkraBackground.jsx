// Simplified Adinkra shapes. PLACEHOLDERS: replace with proper vectors from a designer or
// cultural reviewer before launch. Filled shapes stay visible at the 5-8% opacity in the brief.
const HEART = 'M12 21C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1.5A4.5 4.5 0 0 1 21 8c0 3-2 7-9 13z'
const SYMBOLS = {
  // heart with a smaller heart cut out
  akoma: { fill: true, d: `${HEART} M12 16.5C8.5 13.5 7.5 11.5 7.5 9.8a2.2 2.2 0 0 1 4.5-.5 2.2 2.2 0 0 1 4.5.5c0 1.7-1 3.7-4.5 6.7z` },
  // heart with two curls cut out at the top
  sankofa: { fill: true, d: `${HEART} M6.4 9a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z M14.4 9a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z M12 18c-3-2.500-4-4.500-4-6h8c0 1.500-1 3.500-4 6z` },
  wawaaba: { fill: false, d: 'M12 3v18 M5 7.5c4 0 7 2 7 4.500 M19 7.500c-4 0-7 2-7 4.500 M5 16.500c4 0 7-2 7-4.500 M19 16.500c-4 0-7-2-7-4.500' },
  gyenyame: { fill: false, d: 'M9 4c3-1.500 7 0 7 3.500S11 11 12 12.500 M15 20c-3 1.500-7 0-7-3.500S13 13 12 11.500 M12 3v2 M12 19v2 M5 12h2 M17 12h2' },
}
const GOLD = '#D9822B'
const TEAL = '#0B3B46'
// [symbol, left, top, size (px, scaled by screen width), colour, opacity, drift, seconds]
const ITEMS = [
  ['akoma', '-4%', '8%', 1.0, GOLD, 0.08, 'a', 55], ['gyenyame', '74%', '4%', 1.1, TEAL, 0.06, 'b', 65],
  ['sankofa', '62%', '40%', 1.2, GOLD, 0.07, 'c', 60], ['wawaaba', '6%', '52%', 1.0, TEAL, 0.06, 'a', 70],
  ['akoma', '70%', '78%', 1.0, TEAL, 0.06, 'b', 58], ['gyenyame', '2%', '82%', 1.1, GOLD, 0.08, 'c', 62],
  ['wawaaba', '42%', '14%', 0.9, GOLD, 0.07, 'b', 68], ['sankofa', '30%', '70%', 1.1, TEAL, 0.06, 'a', 72],
  ['akoma', '88%', '56%', 0.9, GOLD, 0.07, 'c', 64], ['gyenyame', '38%', '38%', 0.8, TEAL, 0.05, 'a', 75],
]

export default function AdinkraBackground() {
  return (
    <div className="adinkra-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {ITEMS.map(([sym, left, top, scale, color, opacity, anim, secs], i) => {
        const s = SYMBOLS[sym]
        const size = `clamp(${Math.round(120 * scale)}px, ${(26 * scale).toFixed(1)}vw, ${Math.round(260 * scale)}px)`
        return (
          <svg key={i} className={`adinkra ${i > 5 ? 'hidden md:block' : ''}`} viewBox="0 0 24 24" width={size} height={size}
            fill={s.fill ? color : 'none'} fillRule="evenodd" stroke={s.fill ? 'none' : color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ left, top, opacity, animationName: `drift-${anim}`, animationDuration: `${secs}s`, animationDelay: `-${i * 9}s` }}>
            <path d={s.d} />
          </svg>
        )
      })}
    </div>
  )
}
