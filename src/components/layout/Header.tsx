import { Menu } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

/** Small-screen bar only: on large screens the sidebar already shows all of this. */
export default function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { profile } = useAuth()

  return (
    <header className="lg:hidden flex items-center gap-3 h-14 px-3 sm:px-5 bg-shell border-b border-shell-border">
      <button
        onClick={onMenuToggle}
        aria-label="Open menu"
        className="p-2.5 rounded-lg cursor-pointer hover:bg-shell-raised transition-colors"
      >
        <Menu className="w-5 h-5 text-shell-text" />
      </button>
      <p className="flex-1 text-sm font-bold text-shell-text">FCC Evaluation</p>
      <div className="w-8 h-8 rounded-full bg-shell-raised flex items-center justify-center" aria-hidden="true">
        <span className="text-xs font-semibold text-shell-accent">
          {profile?.displayName?.charAt(0)?.toUpperCase() || '?'}
        </span>
      </div>
    </header>
  )
}
