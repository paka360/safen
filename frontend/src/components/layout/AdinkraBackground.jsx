import { SYMBOLS } from './Adinkra.jsx'

const GOLD = '#D9822B'
const TEAL = '#0B3B46'
// [symbol, left, top, size (px, scaled by screen width), colour, opacity, drift, seconds]
const ITEMS = [
  ['akoma', '-4%', '8%', 1.0, GOLD, 0.08, 'a', 55], ['eban', '74%', '4%', 1.1, TEAL, 0.06, 'b', 65],
  ['sankofa', '62%', '40%', 1.2, GOLD, 0.07, 'c', 60], ['aya', '6%', '52%', 1.0, TEAL, 0.06, 'a', 70],
  ['nsoromma', '70%', '78%', 1.0, TEAL, 0.06, 'b', 58], ['epa', '2%', '82%', 1.1, GOLD, 0.08, 'c', 62],
  ['adinkrahene', '42%', '14%', 0.9, GOLD, 0.07, 'b', 68], ['nkyinkyim', '30%', '70%', 1.1, TEAL, 0.06, 'a', 72],
  ['akoma', '88%', '56%', 0.9, GOLD, 0.07, 'c', 64], ['aya', '38%', '38%', 0.8, TEAL, 0.05, 'a', 75],
]

export default function AdinkraBackground() {
  return (
    <div className="adinkra-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {ITEMS.map(([sym, left, top, scale, color, opacity, anim, secs], i) => {
        const size = `clamp(${Math.round(120 * scale)}px, ${(26 * scale).toFixed(1)}vw, ${Math.round(260 * scale)}px)`
        return (
          <svg key={i} className={`adinkra ${i > 5 ? 'hidden md:block' : ''}`} viewBox="0 0 100 100" width={size} height={size}
            fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
            style={{ color, left, top, opacity, animationName: `drift-${anim}`, animationDuration: `${secs}s`, animationDelay: `-${i * 9}s` }}>
            {SYMBOLS[sym].paths}
          </svg>
        )
      })}
    </div>
  )
}
