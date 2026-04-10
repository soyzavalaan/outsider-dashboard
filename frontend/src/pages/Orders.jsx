import { useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useOrders } from '../hooks/useOrders'
import { useProducts } from '../hooks/useProducts'
import { useToast } from '../components/Toast'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import MetricCard from '../components/MetricCard'
import { SkeletonTable, SkeletonMetrics } from '../components/Skeleton'
import { ORDER_STATUS, SIZES } from '../lib/constants'

const FILTERS = ['all', 'pending', 'transit', 'delivered', 'cancelled']
const FILTER_LABELS = { all: 'Todos', ...Object.fromEntries(Object.entries(ORDER_STATUS).map(([k,v])=>[k,v.label])) }

const emptyForm = { client_name:'', client_phone:'', client_address:'', product_name:'', size:'M', total:'', notes:'' }

export default function Orders() {
  const { orders, loading, createOrder, updateOrder, deleteOrder } = useOrders()
  const { products, deductStock } = useProducts()
  const toast = useToast()

  const [filter, setFilter]   = useState('all')
  const [search, setSearch]   = useState('')
  const [modal, setModal]     = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm]       = useState(emptyForm)
  const [statusVal, setStatusVal] = useState('pending')
  const [saving, setSaving]   = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const visible = orders.filter(o => {
    const matchFilter = filter === 'all' || o.status === filter
    const matchSearch = !search ||
      o.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.order_code?.toLowerCase().includes(search.toLowerCase()) ||
      o.product_name?.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const stats = {
    total:     orders.length,
    pending:   orders.filter(o=>o.status==='pending').length,
    transit:   orders.filter(o=>o.status==='transit').length,
    revenue:   orders.filter(o=>o.status!=='cancelled').reduce((a,o)=>a+(o.total??0),0),
  }

  const openNew = () => { setForm(emptyForm); setModal('new') }

  const openStatus = (order) => { setSelected(order); setStatusVal(order.status); setModal('status') }

  const handleSave = async () => {
    if (!form.client_name.trim()) return toast('El nombre del cliente es requerido', 'error')
    if (!form.product_name) return toast('Selecciona un producto', 'error')
    setSaving(true)
    try {
      await deductStock(form.product_name, form.size)
      await createOrder({ ...form, total: parseFloat(form.total) || 0, status: 'pending' })
      setModal(null)
      toast('Pedido creado y stock actualizado')
    } catch(e) {
      toast(e.message, 'error')
    }
    setSaving(false)
  }

  const handleStatus = async () => {
    setSaving(true)
    try {
      await updateOrder(selected.id, { status: statusVal })
      setModal(null)
      toast(`Estatus actualizado a "${ORDER_STATUS[statusVal]?.label}"`)
    } catch(e) {
      toast(e.message, 'error')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await deleteOrder(confirmDelete)
      toast('Pedido eliminado')
    } catch(e) {
      toast(e.message, 'error')
    }
    setConfirmDelete(null)
  }

  // Auto-fill price when product is selected
  const handleProductChange = (productName) => {
    const product = products.find(p => p.name === productName)
    setForm(f => ({
      ...f,
      product_name: productName,
      total: product ? String(product.price) : f.total,
    }))
  }

  // Show available stock for selected product+size
  const selectedProduct = products.find(p => p.name === form.product_name)
  const availableStock = selectedProduct?.stock?.[form.size] ?? 0

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-medium">Pedidos</h1>
          <p className="text-outsider-muted text-sm">Gestión de entregas</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} /> Nuevo pedido
        </button>
      </div>

      {loading ? <SkeletonMetrics /> : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Total pedidos" value={stats.total}   sub="histórico" />
          <MetricCard label="Pendientes"    value={stats.pending} sub="por preparar" />
          <MetricCard label="En camino"     value={stats.transit} sub="en ruta" />
          <MetricCard label="Ingresos" value={`$${stats.revenue.toLocaleString('es-MX')}`} sub="MXN" />
        </div>
      )}

      {/* Filters + search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                filter === f
                  ? 'bg-outsider-white text-outsider-black border-outsider-white'
                  : 'text-outsider-muted border-outsider-border hover:text-outsider-light'
              }`}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-outsider-muted" />
          <input
            className="input pl-8"
            placeholder="Buscar cliente, ID o producto..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-x-auto">
        {loading ? (
          <SkeletonTable rows={6} cols={8} />
        ) : (
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-outsider-border">
                {['ID','Cliente','Producto','Talla','Total','Fecha','Estatus',''].map(h => (
                  <th key={h} className="text-left text-xs text-outsider-muted font-medium px-4 py-3 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(o => (
                <tr key={o.id} className="border-b border-outsider-border last:border-0 hover:bg-outsider-gray/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-outsider-muted whitespace-nowrap">{o.order_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.client_name}</p>
                    <p className="text-xs text-outsider-muted">{o.client_phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{o.product_name}</p>
                    <p className="text-xs text-outsider-muted truncate max-w-[160px]">{o.client_address}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 border border-outsider-border rounded text-xs">{o.size}</span>
                  </td>
                  <td className="px-4 py-3 font-medium whitespace-nowrap">${(o.total??0).toLocaleString('es-MX')}</td>
                  <td className="px-4 py-3 text-xs text-outsider-muted whitespace-nowrap">
                    {o.created_at ? format(new Date(o.created_at), 'dd/MM/yyyy', { locale: es }) : '—'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openStatus(o)} className="btn-secondary py-1 px-2 text-xs">Estado</button>
                      <button onClick={() => setConfirmDelete(o.id)} className="p-1.5 text-outsider-muted hover:text-red-400 transition-colors rounded">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-outsider-muted text-xs">Sin pedidos con este filtro</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* New order modal */}
      <Modal open={modal === 'new'} onClose={() => setModal(null)} title="Nuevo pedido">
        <div className="space-y-3">
          {[
            { id:'client_name',    label:'Cliente *',              placeholder:'Nombre completo' },
            { id:'client_phone',   label:'WhatsApp',              placeholder:'+52 55 1234 5678' },
            { id:'client_address', label:'Dirección de entrega',  placeholder:'Calle, colonia, ciudad' },
          ].map(f => (
            <div key={f.id}>
              <label className="block text-xs text-outsider-muted mb-1">{f.label}</label>
              <input className="input" placeholder={f.placeholder} value={form[f.id]} onChange={e=>setForm({...form,[f.id]:e.target.value})} />
            </div>
          ))}
          <div>
            <label className="block text-xs text-outsider-muted mb-1">Producto *</label>
            <select className="input" value={form.product_name} onChange={e=>handleProductChange(e.target.value)}>
              <option value="">Seleccionar...</option>
              {products.map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-outsider-muted mb-1">Talla</label>
              <select className="input" value={form.size} onChange={e=>setForm({...form,size:e.target.value})}>
                {SIZES.map(s=><option key={s}>{s}</option>)}
              </select>
              {form.product_name && (
                <p className={`text-xs mt-1 ${availableStock <= 0 ? 'text-red-400' : availableStock <= 3 ? 'text-amber-400' : 'text-outsider-muted'}`}>
                  {availableStock <= 0 ? '⚠ Sin stock' : `${availableStock} disponibles`}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs text-outsider-muted mb-1">Total ($MXN)</label>
              <input className="input" type="number" placeholder="0" value={form.total} onChange={e=>setForm({...form,total:e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-outsider-muted mb-1">Notas</label>
            <input className="input" placeholder="Instrucciones especiales..." value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className="btn-secondary">Cancelar</button>
          <button onClick={handleSave} disabled={saving || (form.product_name && availableStock <= 0)} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? 'Guardando...' : 'Guardar pedido'}
          </button>
        </div>
      </Modal>

      {/* Status modal */}
      <Modal open={modal === 'status'} onClose={() => setModal(null)} title="Actualizar estatus">
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-outsider-muted mb-1">Estatus</label>
            <select className="input" value={statusVal} onChange={e=>setStatusVal(e.target.value)}>
              {Object.entries(ORDER_STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className="btn-secondary">Cancelar</button>
          <button onClick={handleStatus} disabled={saving} className="btn-primary">
            {saving ? 'Guardando...' : 'Actualizar'}
          </button>
        </div>
      </Modal>

      {/* Confirm delete */}
      <ConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar pedido"
        message="Esta acción no se puede deshacer. ¿Estás seguro de que quieres eliminar este pedido?"
        confirmLabel="Eliminar"
        danger
      />
    </div>
  )
}
