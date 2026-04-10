import { useState } from 'react'
import { Plus, Trash2, AlertTriangle, Pencil, Search } from 'lucide-react'
import { useProducts } from '../hooks/useProducts'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import MetricCard from '../components/MetricCard'
import { SkeletonGrid, SkeletonMetrics } from '../components/Skeleton'
import { PRODUCT_CATEGORIES, SIZES, CAT_EMOJI } from '../lib/constants'

const emptyForm = { name:'', category:'Hoodies', price:'', stock: Object.fromEntries(SIZES.map(s=>[s,'0'])) }

export default function Stock() {
  const { products, loading, createProduct, updateProduct, deleteProduct } = useProducts()
  const toast = useToast()

  const [modal, setModal]     = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm]       = useState(emptyForm)
  const [saving, setSaving]   = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [search, setSearch]   = useState('')
  const [catFilter, setCatFilter] = useState('all')

  const stats = {
    total:   products.length,
    units:   products.reduce((a,p)=>a+Object.values(p.stock??{}).reduce((b,v)=>b+(v??0),0),0),
    low:     products.filter(p=>Object.values(p.stock??{}).some(v=>v>0&&v<=3)).length,
    out:     products.filter(p=>Object.values(p.stock??{}).every(v=>!v||v===0)).length,
  }

  const filtered = products.filter(p => {
    const matchCat = catFilter === 'all' || p.category === catFilter
    const matchSearch = !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const openNew = () => {
    setEditingId(null)
    setForm(emptyForm)
    setModal(true)
  }

  const openEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price ?? 0),
      stock: Object.fromEntries(SIZES.map(s => [s, String(product.stock?.[s] ?? 0)])),
    })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return toast('El nombre es requerido', 'error')
    setSaving(true)
    try {
      const stock = Object.fromEntries(Object.entries(form.stock).map(([k,v])=>[k,parseInt(v)||0]))
      const data = { name: form.name, category: form.category, price: parseFloat(form.price)||0, stock }

      if (editingId) {
        await updateProduct(editingId, data)
        toast('Producto actualizado')
      } else {
        await createProduct(data)
        toast('Producto agregado al inventario')
      }
      setModal(false)
      setEditingId(null)
      setForm(emptyForm)
    } catch(e) {
      toast(e.message, 'error')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await deleteProduct(confirmDelete)
      toast('Producto eliminado')
    } catch(e) {
      toast(e.message, 'error')
    }
    setConfirmDelete(null)
  }

  const setStock = (size, val) => setForm(f=>({...f, stock:{...f.stock,[size]:val}}))

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-medium">Inventario</h1>
          <p className="text-outsider-muted text-sm">Control de stock por producto y talla</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} /> Nuevo producto
        </button>
      </div>

      {loading ? <SkeletonMetrics /> : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Productos"    value={stats.total} sub="en catálogo" />
          <MetricCard label="Unidades"     value={stats.units} sub="en inventario" />
          <MetricCard label="Stock bajo"   value={stats.low}   sub="≤3 unidades" />
          <MetricCard label="Agotados"     value={stats.out}   sub="sin stock" />
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1 rounded-full text-xs border transition-colors ${
              catFilter === 'all'
                ? 'bg-outsider-white text-outsider-black border-outsider-white'
                : 'text-outsider-muted border-outsider-border hover:text-outsider-light'
            }`}
          >
            Todos
          </button>
          {PRODUCT_CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                catFilter === c
                  ? 'bg-outsider-white text-outsider-black border-outsider-white'
                  : 'text-outsider-muted border-outsider-border hover:text-outsider-light'
              }`}
            >
              {CAT_EMOJI[c]} {c}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-outsider-muted" />
          <input
            className="input pl-8"
            placeholder="Buscar producto..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 200 }}
          />
        </div>
      </div>

      {loading ? (
        <SkeletonGrid count={8} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(p => {
            const stockEntries = Object.entries(p.stock ?? {})
            const total = stockEntries.reduce((a,[,v])=>a+(v??0),0)
            const hasLow = stockEntries.some(([,v])=>v>0&&v<=3)
            return (
              <div key={p.id} className="card space-y-3 group">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-2xl leading-none">{CAT_EMOJI[p.category] ?? '👕'}</span>
                    <h3 className="text-sm font-medium mt-1.5">{p.name}</h3>
                    <p className="text-xs text-outsider-muted">{p.category}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {hasLow && <AlertTriangle size={13} className="text-amber-400" />}
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1 text-outsider-muted hover:text-outsider-white transition-colors rounded opacity-0 group-hover:opacity-100"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(p.id)}
                      className="p-1 text-outsider-muted hover:text-red-400 transition-colors rounded opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <p className="text-base font-semibold">${(p.price??0).toLocaleString('es-MX')}</p>

                <div className="flex flex-wrap gap-1.5">
                  {stockEntries.map(([size, qty]) => {
                    const out = !qty || qty === 0
                    const low = qty > 0 && qty <= 3
                    return (
                      <span
                        key={size}
                        className={`px-2 py-0.5 rounded text-xs border ${
                          out ? 'border-red-800/50 text-red-500 bg-red-900/20 line-through' :
                          low ? 'border-amber-800/50 text-amber-400 bg-amber-900/20' :
                                'border-outsider-border text-outsider-light'
                        }`}
                      >
                        {size} {out ? '—' : qty}
                      </span>
                    )
                  })}
                </div>

                <p className="text-xs text-outsider-muted border-t border-outsider-border pt-2">
                  Total: <span className="text-outsider-white font-medium">{total}</span> uds.
                </p>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-outsider-muted text-sm py-10">
              {search || catFilter !== 'all' ? 'Sin productos con este filtro' : 'Sin productos en inventario'}
            </p>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => { setModal(false); setEditingId(null) }} title={editingId ? 'Editar producto' : 'Nuevo producto'}>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-outsider-muted mb-1">Nombre del producto *</label>
            <input className="input" placeholder="Ej. Hoodie Urban Black" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-outsider-muted mb-1">Categoría</label>
              <select className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                {PRODUCT_CATEGORIES.map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-outsider-muted mb-1">Precio ($MXN)</label>
              <input className="input" type="number" placeholder="0" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-outsider-muted mb-2">Stock por talla</label>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map(s => (
                <div key={s}>
                  <label className="block text-xs text-outsider-muted mb-1 text-center">{s}</label>
                  <input
                    className="input text-center"
                    type="number" min="0"
                    value={form.stock[s]}
                    onChange={e => setStock(s, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => { setModal(false); setEditingId(null) }} className="btn-secondary">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar producto'}
          </button>
        </div>
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar producto"
        message="Esta acción eliminará el producto y todo su inventario. ¿Continuar?"
        confirmLabel="Eliminar"
        danger
      />
    </div>
  )
}
