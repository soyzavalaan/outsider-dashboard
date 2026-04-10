import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase, isDemo } from '../lib/supabase'
import { DEMO_ORDERS } from '../lib/demoData'

export function useOrders() {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const initialLoad = useRef(true)
  const nextId = useRef(100)

  // ── Demo mode ─────────────────────────────────────────
  if (isDemo) {
    const [demoOrders, setDemoOrders] = useState(DEMO_ORDERS)
    const [demoLoading, setDemoLoading] = useState(true)

    useEffect(() => {
      const t = setTimeout(() => setDemoLoading(false), 600)
      return () => clearTimeout(t)
    }, [])

    const createOrder = async (payload) => {
      const num = demoOrders.length + 1
      const order_code = `ORD-${String(num).padStart(3, '0')}`
      const newOrder = { ...payload, id: String(nextId.current++), order_code, created_at: new Date().toISOString() }
      setDemoOrders(prev => [newOrder, ...prev])
    }

    const updateOrder = async (id, payload) => {
      setDemoOrders(prev => prev.map(o => o.id === id ? { ...o, ...payload } : o))
    }

    const deleteOrder = async (id) => {
      setDemoOrders(prev => prev.filter(o => o.id !== id))
    }

    return { orders: demoOrders, loading: demoLoading, error: null, createOrder, updateOrder, deleteOrder, refetch: () => {} }
  }

  // ── Supabase mode ─────────────────────────────────────

  const fetchOrders = useCallback(async () => {
    if (initialLoad.current) setLoading(true)
    const { data, error: err } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (err) setError(err.message)
    else { setOrders(data); setError(null) }
    setLoading(false)
    initialLoad.current = false
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  // Realtime subscription — handles all sync
  useEffect(() => {
    const channel = supabase
      .channel('orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchOrders)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetchOrders])

  const generateOrderCode = useCallback(async () => {
    const { data } = await supabase
      .from('orders')
      .select('order_code')
      .order('created_at', { ascending: false })
      .limit(1)
    const last = data?.[0]?.order_code
    const num = last ? parseInt(last.replace('ORD-', ''), 10) + 1 : 1
    return `ORD-${String(num).padStart(3, '0')}`
  }, [])

  const createOrder = async (payload) => {
    const order_code = await generateOrderCode()
    const { error: err } = await supabase.from('orders').insert({ ...payload, order_code })
    if (err) throw new Error(err.message)
  }

  const updateOrder = async (id, payload) => {
    const { error: err } = await supabase.from('orders').update(payload).eq('id', id)
    if (err) throw new Error(err.message)
  }

  const deleteOrder = async (id) => {
    const { error: err } = await supabase.from('orders').delete().eq('id', id)
    if (err) throw new Error(err.message)
  }

  return { orders, loading, error, createOrder, updateOrder, deleteOrder, refetch: fetchOrders }
}
