import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase, isDemo } from '../lib/supabase'
import { DEMO_PRODUCTS } from '../lib/demoData'

export function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const initialLoad = useRef(true)
  const nextId = useRef(100)

  // ── Demo mode ─────────────────────────────────────────
  if (isDemo) {
    const [demoProducts, setDemoProducts] = useState(DEMO_PRODUCTS)
    const [demoLoading, setDemoLoading] = useState(true)

    useEffect(() => {
      const t = setTimeout(() => setDemoLoading(false), 600)
      return () => clearTimeout(t)
    }, [])

    const createProduct = async (payload) => {
      const newProduct = { ...payload, id: String(nextId.current++), created_at: new Date().toISOString() }
      setDemoProducts(prev => [...prev, newProduct])
    }

    const updateProduct = async (id, payload) => {
      setDemoProducts(prev => prev.map(p => p.id === id ? { ...p, ...payload } : p))
    }

    const deleteProduct = async (id) => {
      setDemoProducts(prev => prev.filter(p => p.id !== id))
    }

    const deductStock = async (productName, size, qty = 1) => {
      setDemoProducts(prev => prev.map(p => {
        if (p.name !== productName) return p
        const current = p.stock?.[size] ?? 0
        if (current < qty) throw new Error(`Stock insuficiente para ${productName} talla ${size}`)
        return { ...p, stock: { ...p.stock, [size]: current - qty } }
      }))
    }

    return { products: demoProducts, loading: demoLoading, error: null, createProduct, updateProduct, deleteProduct, deductStock, refetch: () => {} }
  }

  // ── Supabase mode ─────────────────────────────────────

  const fetchProducts = useCallback(async () => {
    if (initialLoad.current) setLoading(true)
    const { data, error: err } = await supabase
      .from('products')
      .select('*')
      .order('name')
    if (err) setError(err.message)
    else { setProducts(data); setError(null) }
    setLoading(false)
    initialLoad.current = false
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchProducts)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetchProducts])

  const createProduct = async (payload) => {
    const { error: err } = await supabase.from('products').insert(payload)
    if (err) throw new Error(err.message)
  }

  const updateProduct = async (id, payload) => {
    const { error: err } = await supabase.from('products').update(payload).eq('id', id)
    if (err) throw new Error(err.message)
  }

  const deleteProduct = async (id) => {
    const { error: err } = await supabase.from('products').delete().eq('id', id)
    if (err) throw new Error(err.message)
  }

  /** Descuenta stock de un producto por talla */
  const deductStock = async (productName, size, qty = 1) => {
    const product = products.find(p => p.name === productName)
    if (!product) return
    const current = product.stock?.[size] ?? 0
    if (current < qty) throw new Error(`Stock insuficiente para ${productName} talla ${size}`)
    const newStock = { ...product.stock, [size]: current - qty }
    await updateProduct(product.id, { stock: newStock })
  }

  return { products, loading, error, createProduct, updateProduct, deleteProduct, deductStock, refetch: fetchProducts }
}
