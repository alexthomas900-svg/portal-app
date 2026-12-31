import type { LucideIcon } from 'lucide-react'

export interface Stat {
  icon: LucideIcon
  label: string
  value: number
  onSelect?: () => void
  selected?: boolean
}

/** One row of counts. Counts with `onSelect` act as filters for the list below. */
export default function StatStrip({ stats, label }: { stats: Stat[]; label: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="card mb-8 grid gap-px overflow-hidden grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))]"
    >
      {stats.map((stat) => {
        const content = (
          <>
            <span className="block text-2xl font-semibold tabular-nums">{stat.value}</span>
            <span className="flex items-center gap-1.5 text-sm">
              <stat.icon className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />
              {stat.label}
            </span>
          </>
        )
        return stat.onSelect ? (
          <button
            key={stat.label}
            type="button"
            onClick={stat.onSelect}
            aria-pressed={stat.selected}
            className={`px-4 py-3 text-left cursor-pointer outline-1 outline-border transition-colors focus-visible:relative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600 ${
              stat.selected ? 'bg-primary-50 text-primary' : 'bg-surface text-text hover:bg-surface-hover'
            }`}
          >
            {content}
          </button>
        ) : (
          <div key={stat.label} className="bg-surface px-4 py-3 text-text outline-1 outline-border">{content}</div>
        )
      })}
    </div>
  )
}
