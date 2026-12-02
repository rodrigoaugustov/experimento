import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { brand } from '@/lib/brand'
import { isDemoMode } from '@/lib/env'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from './theme-toggle'
import { navItems } from './nav'

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">H</div>
      <span className="whitespace-nowrap font-semibold tracking-tight">{brand.name}</span>
    </div>
  )
}

export function AppShell() {
  const { pathname } = useLocation()
  const current = navItems.find((n) => (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)))

  return (
    <div className="min-h-dvh md:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 border-r bg-sidebar p-4 md:flex">
        <div className="px-2 pt-1"><Logo /></div>
        <nav className="flex flex-col gap-1" aria-label="Navegação principal">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground', isActive && 'bg-accent text-accent-foreground')}>
              <Icon className="size-4" />{label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur md:px-8">
        <div className="md:hidden"><Logo /></div>
        <h2 className="hidden text-sm font-medium text-muted-foreground md:block">{current?.label}</h2>
        <div className="flex items-center gap-2">
          {isDemoMode && <Badge variant="outline" className="border-warning text-warning" title="Sem Supabase: dados salvos só neste navegador">Modo demonstração</Badge>}
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-28 md:px-8 md:pb-10">
        <Outlet />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 backdrop-blur md:hidden" aria-label="Navegação inferior">
        <ul className="grid grid-cols-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'}
                className={({ isActive }) => cn('flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors active:scale-95', isActive && 'text-primary')}>
                <Icon className="size-5" />{label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
