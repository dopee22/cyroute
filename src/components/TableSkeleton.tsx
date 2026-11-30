interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 5 }: TableSkeletonProps) {
  return (
    <div
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      aria-busy="true"
      aria-label="Veriler yükleniyor"
    >
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 flex gap-6">
        {Array.from({ length: columns }).map((_, idx) => (
          <div
            key={`head-${idx}`}
            className="h-3 bg-slate-200/80 rounded animate-pulse flex-1 max-w-[120px]"
          />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={`row-${rIdx}`} className="px-4 py-3.5 flex items-center gap-6">
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-36 bg-slate-200/70 rounded animate-pulse" />
              <div className="h-2.5 w-24 bg-slate-100 rounded animate-pulse" />
            </div>
            {Array.from({ length: columns - 1 }).map((__, cIdx) => (
              <div
                key={`cell-${rIdx}-${cIdx}`}
                className="h-3 bg-slate-200/60 rounded animate-pulse flex-1 max-w-[110px]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
