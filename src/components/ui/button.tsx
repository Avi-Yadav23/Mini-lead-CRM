import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-[8px] text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-[#00D4FF] to-[#7C3AED] text-[#09090B] border-none hover:opacity-90",
        destructive: "bg-[#EF4444] text-white hover:bg-[#EF4444]/90",
        outline: "border border-[#27272A] bg-transparent hover:bg-[#1C1C1F] hover:text-[#FAFAFA] text-[#A1A1AA]",
        secondary: "bg-[#1C1C1F] text-[#FAFAFA] hover:bg-[#27272A]",
        ghost: "border border-transparent hover:border-[#27272A] hover:bg-[#1C1C1F] text-[#A1A1AA] hover:text-[#FAFAFA]",
        link: "text-[#00D4FF] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[36px] px-[16px]",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-8",
        icon: "h-[36px] w-[36px]",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
