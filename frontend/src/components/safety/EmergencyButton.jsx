import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'

export default function EmergencyButton() {
  return (
    <Link to="/emergency"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }} className="fixed right-4 z-50 flex items-center gap-2 bg-alert px-5 py-4 text-base font-bold text-white shadow-lg">
      <Phone size={20} aria-hidden="true" /> Emergency help
    </Link>
  )
}
