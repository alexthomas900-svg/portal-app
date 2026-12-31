import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  Users,
  Settings,
  LogOut,
  GraduationCap,
  X,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { signOut } from '../../services/auth'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const facultyLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/applications', icon: FileText, label: 'My Applications' },
]

const internalReviewerLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/review/applications', icon: ClipboardCheck, label: 'Review Applications' },
]

const externalReviewerLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/external-review', icon: ClipboardCheck, label: 'Evaluations' },
]

const committeeLinks = [
  { to: '/committee', icon: ClipboardCheck, label: 'Committee Portal' },
]

const adminLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/applications', icon: FileText, label: 'All Applications' },
  { to: '/committee', icon: ClipboardCheck, label: 'Committee Portal' },
  { to: '/admin/users', icon: Users, label: 'User Management' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { role, profile } = useAuth()
  const navigate = useNavigate()

  const links =
    role === 'admin'
      ? adminLinks
      : role === 'internal_reviewer'
        ? internalReviewerLinks
        : role === 'external_reviewer'
          ? externalReviewerLinks
          : role === 'committee_member'
            ? committeeLinks
          : facultyLinks

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-shell/60 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64 bg-shell overflow-hidden
          flex flex-col transition-[translate,visibility] duration-200 ease-out
          lg:translate-x-0 lg:static lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full invisible lg:visible'}
        `}
      >
        <svg className="absolute inset-x-0 bottom-0 -z-10 w-full" viewBox="0 0 256 200" aria-hidden="true">
          <path d="M0 74C44 60 84 30 128 28C168 40 212 66 256 62V200H0Z" fill="#2b1f17" />
          <path d="M128 28C120 52 142 66 128 92C114 118 84 136 78 200H0V74C44 60 84 30 128 28Z" fill="#261b14" />
          <path d="M0 128C70 124 130 96 190 92C216 92 238 98 256 106V200H0Z" fill="#32241a" />
        </svg>

        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-shell-border">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-7 h-7 shrink-0 text-shell-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-shell-text leading-tight">FCC Evaluation</p>
              <p className="text-xs text-shell-muted">Faculty Portal</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close menu" className="lg:hidden p-2 rounded-lg hover:bg-shell-raised">
            <X className="w-5 h-5 text-shell-text" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Main" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-shell-raised text-shell-text [&>svg]:text-shell-accent'
                    : 'text-shell-muted hover:bg-shell-raised/60 hover:text-shell-text'
                }`
              }
            >
              <link.icon className="w-[18px] h-[18px]" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="px-3 pb-4 mt-auto">
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-shell-text truncate">{profile?.displayName}</p>
            <p className="text-xs text-shell-muted truncate">{profile?.username ?? profile?.email}</p>
            <p className="text-xs text-shell-accent capitalize mt-1">
              {role?.replace('_', ' ')}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 w-full px-3 py-2 mt-1 text-sm cursor-pointer text-shell-text rounded-lg hover:bg-shell-raised transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
