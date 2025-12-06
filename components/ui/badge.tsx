import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 shadow-micro",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-terracotta text-white hover:bg-terracotta/90 shadow-soft",
        secondary:
          "border-transparent bg-sand text-charcoal hover:bg-sand/80 border-charcoal/10",
        destructive:
          "border-transparent bg-destructive text-white hover:bg-destructive/90 shadow-soft",
        outline: "text-charcoal border-charcoal/20 bg-white hover:bg-sand/50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

