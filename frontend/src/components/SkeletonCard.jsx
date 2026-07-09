export default function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-4">
        <div className="skeleton h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-6">
            <div className="skeleton h-4 w-16" />
            <div className="skeleton h-3 flex-1 max-w-40" />
            <div className="skeleton h-4 w-16" />
          </div>
          <div className="skeleton h-3 w-32" />
        </div>
        <div className="hidden flex-col items-end gap-2 sm:flex">
          <div className="skeleton h-6 w-24" />
          <div className="skeleton h-3 w-16" />
        </div>
      </div>
    </div>
  )
}

export function SkeletonResults() {
  return (
    <div className="space-y-3">
      <div className="mb-5 flex items-center gap-3">
        <div className="skeleton h-9 w-28 rounded-full" />
        <div className="skeleton h-9 w-28 rounded-full" />
        <div className="skeleton h-9 w-28 rounded-full" />
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
