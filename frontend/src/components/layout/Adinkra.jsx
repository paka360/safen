// Adinkra symbols drawn as simple line art (100 x 100 grid, drawn with the current text colour).
// Each one is a traditional Akan symbol. Names and meanings follow common usage; have a Ghanaian cultural
// reviewer or designer check them before the artwork is treated as final.
export const SYMBOLS = {
  eban: {
    name: 'Eban', meaning: 'The fence. Safety, security and love.',
    paths: (<>
      <path d="M12 90V12H88V90H56M44 90H12" /><path d="M30 72V30H70V72H56M44 72H30" /><path d="M44 72V90M56 72V90" />
    </>),
  },
  akoma: {
    name: 'Akoma', meaning: 'The heart. Patience and care.',
    paths: <path d="M50 88C12 60 6 32 24 19C37 10 48 18 50 31C52 18 63 10 76 19C94 32 88 60 50 88Z" />,
  },
  epa: {
    name: 'Epa', meaning: 'Handcuffs. Law and justice.',
    paths: (<>
      <rect x="10" y="30" width="48" height="40" rx="16" /><rect x="42" y="30" width="48" height="40" rx="16" /><path d="M50 42V58" />
    </>),
  },
  aya: {
    name: 'Aya', meaning: 'The fern. Endurance and resourcefulness.',
    paths: (<>
      <path d="M50 92V12" /><path d="M50 78L26 62M50 78L74 62M50 58L28 42M50 58L72 42M50 38L34 26M50 38L66 26" />
    </>),
  },
  sankofa: {
    name: 'Sankofa', meaning: 'Go back and fetch it. Learn from the past.',
    paths: (<>
      <path d="M50 90C16 64 8 38 22 24C32 14 46 20 47 32C48 41 39 44 34 39C30 35 33 29 38 31" />
      <path d="M50 90C84 64 92 38 78 24C68 14 54 20 53 32C52 41 61 44 66 39C70 35 67 29 62 31" />
    </>),
  },
  nsoromma: {
    name: 'Nsoromma', meaning: 'Child of the heavens. A star that watches over us.',
    paths: (<>
      <circle cx="50" cy="50" r="42" />
      <polygon points="50,22 56.9,41.2 77.5,42.2 61.4,54.8 66.7,74.6 50,63 33.3,74.6 38.6,54.8 22.5,42.2 43.1,41.2" />
    </>),
  },
  nkyinkyim: {
    name: 'Nkyinkyim', meaning: 'Twisting. Initiative and making your own way.',
    paths: (<><path d="M26 88L74 68L26 48L74 28L34 12" /><circle cx="26" cy="88" r="3" fill="currentColor" /></>),
  },
  adinkrahene: {
    name: 'Adinkrahene', meaning: 'Chief of the Adinkra symbols. Leadership and greatness.',
    paths: (<><circle cx="50" cy="50" r="12" /><circle cx="50" cy="50" r="26" /><circle cx="50" cy="50" r="40" /></>),
  },
}

export function Adinkra({ name, size = 24, strokeWidth = 7, className = '' }) {
  const s = SYMBOLS[name]
  if (!s) return null
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 100 100" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {s.paths}
    </svg>
  )
}
