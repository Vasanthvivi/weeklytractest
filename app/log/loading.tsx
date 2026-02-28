export default function LogLoading() {
  return (
    <div className="animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div>
          <div className="h-8 bg-gray-200 rounded-lg w-44 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-72" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 bg-gray-200 rounded-lg w-20" />
          <div className="h-4 bg-gray-200 rounded w-36" />
          <div className="h-8 bg-gray-200 rounded-lg w-20" />
        </div>
      </div>

      {/* Hint bar skeleton */}
      <div className="h-10 bg-blue-50 border border-blue-100 rounded-lg mb-5" />

      {/* 4-bucket grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-100 rounded-xl p-4"
            style={{ minHeight: "280px" }}
          >
            <div className="h-5 bg-gray-200 rounded w-32 mb-4" />
            <div className="space-y-2 flex-1">
              {[...Array(i + 1)].map((_, j) => (
                <div key={j} className="h-9 bg-gray-200 rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

