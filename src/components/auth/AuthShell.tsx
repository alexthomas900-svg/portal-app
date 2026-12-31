import type { ReactNode } from 'react'
import { GraduationCap } from 'lucide-react'
import DuneScene from './DuneScene'

/** Shared frame for the sign-in, registration and password pages. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(30rem,42%)]">
      <div className="relative isolate overflow-hidden bg-shell h-52 sm:h-[42vw] sm:max-h-80 lg:max-h-none lg:h-screen lg:sticky lg:top-0">
        <DuneScene />
        <div className="relative p-6 lg:p-12">
          <div className="flex items-center gap-3 text-shell-text">
            <GraduationCap className="w-8 h-8 shrink-0 text-shell-accent" aria-hidden="true" />
            <p className="text-sm font-medium">Forman Christian College (A Chartered University)</p>
          </div>
          <p className="mt-3 lg:mt-10 max-w-md text-2xl lg:text-5xl lg:leading-[1.12] font-medium text-shell-text text-balance">
            Faculty Evaluation Portal
          </p>
        </div>
      </div>
      <main className="flex items-center justify-center px-5 py-8 sm:px-10 lg:py-10">
        <div className="page-enter w-full max-w-md">{children}</div>
      </main>
    </div>
  )
}
