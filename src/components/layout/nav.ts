import { Database, LayoutDashboard, Palette, Presentation, type LucideIcon } from 'lucide-react'

export type NavItem = { to: string; label: string; icon: LucideIcon }

/** Itens de navegação (sidebar no desktop, barra inferior no celular). Adicione as telas do MVP aqui. */
export const navItems: NavItem[] = [
  { to: '/', label: 'Início', icon: LayoutDashboard },
  { to: '/infra', label: 'Infra', icon: Database },
  { to: '/design-system', label: 'Design', icon: Palette },
  { to: '/apresentacao', label: 'Apresentar', icon: Presentation },
]
