import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext({ lowData: false, setLowData: () => {} })
export const useLowData = () => useContext(Ctx)

export function LowDataProvider({ children }) {
  const [lowData, setLowData] = useState(() => {
    try {
      const saved = localStorage.getItem('safen:lowdata')
      if (saved !== null) return saved === '1'
    } catch { /* storage blocked */ }
    const c = navigator.connection // respect data saver and very slow connections
    return Boolean(c?.saveData) || ['slow-2g', '2g'].includes(c?.effectiveType)
  })
  useEffect(() => {
    document.documentElement.dataset.lowdata = String(lowData)
    try { localStorage.setItem('safen:lowdata', lowData ? '1' : '0') } catch { /* ignore */ }
  }, [lowData])
  return <Ctx.Provider value={{ lowData, setLowData }}>{children}</Ctx.Provider>
}
