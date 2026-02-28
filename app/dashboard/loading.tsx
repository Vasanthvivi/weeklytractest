export default function DashboardLoading() {
  return (
    <div className="animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div>
          <div className="h-8 bg-gray-200 rounded-lg w-48 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-64" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 bg-gray-200 rounded-lg w-20" />
          <div className="h-4 bg-gray-200 rounded w-36" />
          <div className="h-8 bg-gray-200 rounded-lg w-20" />
        </div>
      </div>

      {/* Member card skeletons */}
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
          >
            {/* Member header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div className="w-9 h-9 rounded-full bg-gray-200 shrink-0" />
              <div className="h-5 bg-gray-200 rounded w-32" />
              <div className="ml-auto h-5 bg-gray-100 rounded-full w-20" />
            </div>
            {/* Task grid */}
            <div className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="bg-gray-100 rounded-lg p-3 h-24" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

