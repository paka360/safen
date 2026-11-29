import { useLowData } from '../../context/LowData.jsx'

export default function LowDataToggle() {
  const { lowData, setLowData } = useLowData()
  return (
    <div className="flex items-center gap-3">
      <button role="switch" aria-checked={lowData} aria-labelledby="ld-label" onClick={() => setLowData(!lowData)}
        className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-white transition-colors ${lowData ? 'bg-gold' : 'bg-transparent'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${lowData ? 'left-6' : 'left-0.5'}`} />
      </button>
      <span id="ld-label" className="text-base"><strong>Low-data mode.</strong> Pauses animations and hides large images.</span>
    </div>
  )
}
