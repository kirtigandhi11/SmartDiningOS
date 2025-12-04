"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

// Lookup object for aria-checked values (satisfies linter requirement for literal values)
const ARIA_CHECKED_VALUES = {
  true: "true" as const,
  false: "false" as const,
} as const;

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked = false, onCheckedChange, disabled, className, id, ...props }, ref) => {
    const isChecked = Boolean(checked);
    const baseClassName = cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
      isChecked 
        ? "bg-terracotta shadow-micro" 
        : "bg-charcoal/10 hover:bg-charcoal/15",
      className
    );
    
    if (isChecked) {
      return (
        <button
          type="button"
          role="switch"
          aria-checked="true"
          id={id}
          ref={ref}
          disabled={disabled}
          onClick={() => onCheckedChange?.(!isChecked)}
          className={baseClassName}
          {...props}
        >
          <span
            className={cn(
              "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-md ring-0 transition-all duration-300 translate-x-5"
            )}
          />
        </button>
      );
    }
    
    return (
      <button
        type="button"
        role="switch"
        aria-checked="false"
        id={id}
        ref={ref}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!isChecked)}
        className={baseClassName}
        {...props}
      >
        <span
          className={cn(
            "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-md ring-0 transition-all duration-300 translate-x-0.5"
          )}
        />
      </button>
    );
  }
);
Switch.displayName = "Switch";

export { Switch };

