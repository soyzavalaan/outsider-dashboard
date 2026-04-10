import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useOrders } from '../hooks/useOrders'
import { useProducts } from '../hooks/useProducts'
import MetricCard from '../components/MetricCard'
import StatusBadge from '../components/StatusBadge'
import { SkeletonMetrics, SkeletonTable } from '../components/Skeleton'

export default function Dashboard() {
  const { orders, loading: oLoading } = useOrders()
  const { products, loading: pLoading } = useProducts()

  const stats = useMemo(() => {
    const pending   = orders.filter(o => o.status === 'pending').length
    const transit   = orders.filter(o => o.status === 'transit').length
    const delivered = orders.filter(o => o.status === 'delivered').length
    const revenue   = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((a, o) => a + (o.total ?? 0), 0)
    const lowStock  = products.filter(p =>
      Object.values(p.stock ?? {}).some(v => v > 0 && v <= 3)
    ).length
    return { pending, transit, delivered, revenue, lowStock }
  }, [orders, products])

  const recent = orders.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-medium">Dashboard</h1>
        <p className="text-outsider-muted text-sm">Resumen general de Outsider</p>
      </div>

      {oLoading ? <SkeletonMetrics /> : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Pendientes"   value={stats.pending}   sub="por preparar" />
          <MetricCard label="En camino"    value={stats.transit}   sub="en ruta" />
          <MetricCard label="Entregados"   value={stats.delivered} sub="este período" />
          <MetricCard
            label="Ingresos"
            value={`$${stats.revenue.toLocaleString('es-MX')}`}
            sub="MXN activos"
          />
        </div>
      )}

      {stats.lowStock > 0 && (
        <div className="flex items-center gap-3 p-3 bg-amber-900/20 border border-amber-800/50 rounded-xl text-sm">
          <span className="text-amber-400">⚠</span>
          <span className="text-amber-300">
            {stats.lowStock} producto{stats.lowStock > 1 ? 's' : ''} con stock bajo (≤3 unidades)
          </span>
          <Link to="/stock" className="ml-auto text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
            Ver inventario <ArrowRight size={12} />
          </Link>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium">Pedidos recientes</h2>
          <Link to="/orders" className="text-xs text-outsider-muted hover:text-outsider-light flex items-center gap-1">
            Ver todos <ArrowRight size={12} />
          </Link>
        </div>
        <div className="card p-0 overflow-hidden">
          {oLoading ? (
            <SkeletonTable rows={5} cols={5} />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outsider-border">
                  {['ID', 'Cliente', 'Producto', 'Total', 'Estatus'].map(h => (
                    <th key={h} className="text-left text-xs text-outsider-muted font-medium px-4 py-3 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map(o => (
                  <tr key={o.id} className="border-b border-outsider-border last:border-0 hover:bg-outsider-gray/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-outsider-muted">{o.order_code}</td>
                    <td className="px-4 py-3 font-medium">{o.client_name}</td>
                    <td className="px-4 py-3 text-outsider-light">{o.product_name}</td>
                    <td className="px-4 py-3">${(o.total ?? 0).toLocaleString('es-MX')}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-outsider-muted text-xs">Sin pedidos aún</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
