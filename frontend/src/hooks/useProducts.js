import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'

export function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const initialLoad = useRef(true)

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
