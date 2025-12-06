import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] touch-manipulation relative overflow-hidden group",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-terracotta to-[#d17a63] text-white shadow-modern hover:shadow-glow hover:scale-[1.02] hover:from-[#d17a63] hover:to-terracotta before:absolute before:inset-0 before:bg-white/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        destructive:
          "bg-gradient-to-r from-destructive to-[#e63946] text-white shadow-modern hover:shadow-modern-lg hover:scale-[1.02]",
        outline:
          "border-2 border-charcoal/20 bg-white/80 backdrop-blur-sm hover:bg-white hover:border-terracotta/40 text-charcoal shadow-modern hover:shadow-modern-lg hover:scale-[1.02]",
        secondary:
          "bg-gradient-to-r from-sand to-[#f0ebe0] text-charcoal border border-charcoal/10 shadow-modern hover:shadow-modern-lg hover:scale-[1.02]",
        ghost: "hover:bg-sand/60 text-charcoal/70 hover:text-charcoal hover:scale-[1.02]",
        link: "text-terracotta underline-offset-4 hover:underline hover:text-[#d17a63]",
      },
      size: {
        default: "h-11 min-h-[44px] px-6 py-2.5",
        sm: "h-10 min-h-[44px] rounded-lg px-4 text-xs",
        lg: "h-14 min-h-[44px] rounded-xl px-10 text-base",
        icon: "h-11 w-11 min-h-[44px] min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

