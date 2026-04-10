export default function MetricCard({ label, value, sub }) {
  return (
    <div className="card">
      <p className="text-xs text-outsider-muted mb-1">{label}</p>
      <p className="text-2xl font-semibold text-outsider-white">{value}</p>
      {sub && <p className="text-xs text-outsider-muted mt-0.5">{sub}</p>}
    </div>
  )
}
