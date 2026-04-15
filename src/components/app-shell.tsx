import { BarChart3, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'

import { ZimranHeroBackground } from '@/components/zimran-hero-background'
import { ZimranMarquee } from '@/components/zimran-marquee'
import { ZimranMascot } from '@/components/zimran-mascot'
import { cn } from '@/lib/utils'

const navLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary text-primary-foreground shadow'
      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground',
  )

export function AppShell() {
  return (
    <div className="flex min-h-svh flex-col">
      <ZimranMarquee />
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-dashed border-sidebar-border bg-sidebar">
          <div className="border-b border-dashed border-sidebar-border px-4 py-5">
            <div className="text-sm font-semibold tracking-tight text-primary">
              Zimran
            </div>
            <div className="text-xs text-sidebar-foreground/70">
              Agent Performance
            </div>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-3">
            <NavLink to="/" end className={navLink}>
              <BarChart3 className="size-4" aria-hidden />
              Dashboard
            </NavLink>
            <div className="mt-4 px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/50">
              Agents
            </div>
            <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground/60">
              <Users className="size-4 shrink-0" aria-hidden />
              Open from leaderboard
            </div>
          </nav>
        </aside>
        <div className="relative flex min-w-0 flex-1 flex-col">
          <ZimranHeroBackground />
          <header className="relative border-b border-dashed border-border/80 bg-background/80 px-6 py-6 text-left backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-5">
              <ZimranMascot className="scale-90 sm:scale-100" />
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex w-fit rounded-full bg-primary px-5 py-2.5 text-sm font-semibold tracking-wide text-primary-foreground shadow-[0_0_20px_rgba(168,85,247,0.25)]">
                  Agent performance hub
                </div>
                <div className="min-w-0 sm:pl-2">
                  <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    Support agent performance
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    KPIs, grades, and coaching protocols
                  </p>
                </div>
              </div>
            </div>
          </header>
          <main className="relative flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
