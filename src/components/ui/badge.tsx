import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-base border-2 border-black px-2.5 py-0.5 text-[11px] font-heading font-black uppercase tracking-wider transition-colors select-none shadow-[2px_2px_0px_0px_#000]",
  {
    variants: {
      variant: {
        default: "bg-[#FEF08A] text-black",
        neutral: "bg-white text-black",
        secondary: "bg-[#E8D5FF] text-black",
        lime: "bg-[#D4F5C4] text-black",
        sky: "bg-[#BAE6FD] text-black",
        destructive: "bg-[#FFD6E0] text-black",
        coral: "bg-[#FFD6CC] text-black",
        outline: "bg-white text-black shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
