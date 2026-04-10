export function SkeletonRow({ cols = 5 }) {
  return (
    <tr className="border-b border-outsider-border">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-outsider-gray rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-outsider-border">
          {Array.from({ length: cols }).map((_, i) => (
            <th key={i} className="text-left px-4 py-3">
              <div className="h-3 bg-outsider-gray rounded animate-pulse w-16" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} cols={cols} />
        ))}
      </tbody>
    </table>
  )
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-8 w-8 bg-outsider-gray rounded" />
          <div className="h-4 w-28 bg-outsider-gray rounded" />
          <div className="h-3 w-16 bg-outsider-gray rounded" />
        </div>
      </div>
      <div className="h-5 w-20 bg-outsider-gray rounded" />
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-6 w-12 bg-outsider-gray rounded" />
        ))}
      </div>
      <div className="h-3 w-full bg-outsider-gray rounded" />
    </div>
  )
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonMetrics() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="h-3 w-16 bg-outsider-gray rounded mb-2" />
          <div className="h-7 w-12 bg-outsider-gray rounded mb-1" />
          <div className="h-3 w-20 bg-outsider-gray rounded" />
        </div>
      ))}
    </div>
  )
}
