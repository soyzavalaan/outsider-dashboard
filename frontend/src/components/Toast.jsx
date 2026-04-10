import { useEffect, useState, useCallback, createContext, useContext } from 'react'
import { CheckCircle, AlertTriangle, X, Info } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle,
  error: AlertTriangle,
  info: Info,
}

const COLORS = {
  success: 'bg-green-900/80 border-green-700 text-green-200',
  error: 'bg-red-900/80 border-red-700 text-red-200',
  info: 'bg-blue-900/80 border-blue-700 text-blue-200',
}

function ToastItem({ id, message, type = 'success', onRemove }) {
  const [exiting, setExiting] = useState(false)
  const Icon = ICONS[type] ?? ICONS.info

  const close = useCallback(() => {
    setExiting(true)
    setTimeout(() => onRemove(id), 200)
  }, [id, onRemove])

  useEffect(() => {
    const timer = setTimeout(close, 3500)
    return () => clearTimeout(timer)
  }, [close])

  return (
    <div
      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm shadow-lg backdrop-blur-sm transition-all duration-200 ${COLORS[type]} ${
        exiting ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
      }`}
    >
      <Icon size={15} className="flex-shrink-0" />
      <span className="flex-1">{message}</span>
      <button onClick={close} className="opacity-60 hover:opacity-100 transition-opacity">
        <X size={13} />
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
        {toasts.map(t => (
          <ToastItem key={t.id} {...t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
