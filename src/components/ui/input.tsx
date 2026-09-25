import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-base border-2 border-black bg-white px-3 py-2 text-sm font-medium text-black shadow-[2px_2px_0px_0px_#000] transition-all placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:shadow-[3px_3px_0px_0px_#000] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
