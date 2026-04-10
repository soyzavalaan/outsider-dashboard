import { ORDER_STATUS } from '../lib/constants'

export default function StatusBadge({ status }) {
  const { label, color } = ORDER_STATUS[status] ?? ORDER_STATUS.pending
  return (
    <span className={`badge border ${color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
