import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Gavel,
  Hourglass,
  PencilLine,
  Send,
  type LucideIcon,
} from 'lucide-react'
import type { ApplicationStatus, EligibilityStatus } from '../../types'

const statusConfig: Record<string, { label: string; className: string; icon?: LucideIcon }> = {
  draft: { label: 'Draft', className: 'badge-neutral', icon: PencilLine },
  submitted: { label: 'Submitted', className: 'badge-info', icon: Send },
  under_review: { label: 'Under Review', className: 'badge-warning', icon: Hourglass },
  reviewed: { label: 'Reviewed', className: 'badge-success', icon: CircleCheck },
  decision_made: { label: 'Decision Made', className: 'badge-success', icon: Gavel },
  eligible: { label: 'Eligible', className: 'badge-success', icon: CircleCheck },
  conditionally_eligible: { label: 'Conditionally Eligible', className: 'badge-warning', icon: CircleAlert },
  not_eligible: { label: 'Not Eligible', className: 'badge-danger', icon: CircleX },
}

interface StatusBadgeProps {
  status: ApplicationStatus | EligibilityStatus | string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: 'badge-neutral' }
  return (
    <span className={config.className}>
      {config.icon && <config.icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {config.label}
    </span>
  )
}
