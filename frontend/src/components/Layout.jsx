import { NavLink, Outlet } from 'react-router-dom'
import { Package, ShoppingBag, LayoutDashboard } from 'lucide-react'
import { isDemo } from '../lib/supabase'

const nav = [
  { to: '/',        label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/orders',  label: 'Pedidos',    icon: ShoppingBag     },
  { to: '/stock',   label: 'Inventario', icon: Package         },
]

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      {isDemo && (
        <div className="bg-amber-900/30 border-b border-amber-800/50 text-center py-1.5 text-xs text-amber-300">
          Modo demo — los datos son de ejemplo y se reinician al recargar
        </div>
      )}
      {/* Topbar */}
      <header className="border-b border-outsider-border bg-outsider-dark sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-outsider-white rounded flex items-center justify-center">
              <span className="text-outsider-black text-[9px] font-semibold tracking-widest">OUT</span>
            </div>
            <span className="text-sm font-medium text-outsider-white">Outsider</span>
            <span className="text-outsider-muted text-xs hidden sm:block">Panel de gestión</span>
          </div>
          <nav className="flex gap-1">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    isActive
                      ? 'bg-outsider-gray text-outsider-white'
                      : 'text-outsider-muted hover:text-outsider-light hover:bg-outsider-gray'
                  }`
                }
              >
                <Icon size={13} />
                <span className="hidden sm:block">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
