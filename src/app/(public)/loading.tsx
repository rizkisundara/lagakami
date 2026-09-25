// src/app/(public)/loading.tsx
export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6 animate-pulse">
      {/* Back button skeleton */}
      <div className="h-5 w-32 bg-gray-200 border border-black/40" />

      {/* Hero card skeleton */}
      <div className="rounded-base border-3 border-black bg-white p-6 sm:p-8 shadow-[4px_4px_0px_0px_#000] space-y-4">
        <div className="flex gap-2">
          <div className="h-6 w-36 bg-[#E8D5FF]/60 border border-black" />
          <div className="h-6 w-28 bg-[#FEF08A]/60 border border-black" />
        </div>
        <div className="h-10 w-3/4 max-w-md bg-gray-300 border-2 border-black" />
        <div className="h-4 w-1/2 bg-gray-100 border border-black/20" />
      </div>

      {/* Bracket / Content Box skeleton */}
      <div className="rounded-base border-3 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-4">
        <div className="h-6 w-48 bg-gray-200 border border-black/30" />
        <div className="h-72 w-full bg-[#FFFDF0] border-2 border-dashed border-black/30 flex items-center justify-center">
          <div className="h-6 w-32 bg-gray-200" />
        </div>
      </div>
    </div>
  )
}
