// src/app/(admin)/admin/loading.tsx
// Skeleton instan yang langsung muncul dalam hitungan milidetik saat user berpindah antar-menu admin

export default function AdminSubRouteLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-black pb-4">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-[#FEF08A]/70 border-2 border-black shadow-[2px_2px_0px_0px_#000]" />
          <div className="h-4 w-72 bg-gray-200 border border-black/30" />
        </div>
        <div className="h-10 w-36 bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000]" />
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 border-2 border-black bg-white p-4 shadow-[2px_2px_0px_0px_#000] flex flex-col justify-between"
          >
            <div className="h-4 w-24 bg-gray-200 border border-black/30" />
            <div className="h-8 w-36 bg-gray-300 border border-black/50" />
          </div>
        ))}
      </div>

      {/* Main Table / Content Skeleton */}
      <div className="border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-black/20 pb-3">
          <div className="h-5 w-44 bg-gray-200 border border-black/40" />
          <div className="h-8 w-56 bg-gray-100 border border-black/20" />
        </div>
        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-12 w-full bg-[#FFFDF0] border-2 border-black/20"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
