import * as React from "react";
import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  name?: string;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({});

interface RadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
  name?: string;
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ value, onValueChange, className, children, name, ...props }, ref) => {
    return (
      <RadioGroupContext.Provider value={{ value, onValueChange, name }}>
        <div
          ref={ref}
          className={cn("grid gap-2", className)}
          role="radiogroup"
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  }
);
RadioGroup.displayName = "RadioGroup";

interface RadioGroupItemProps {
  value: string;
  id?: string;
  className?: string;
  disabled?: boolean;
}

const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ value, id, className, disabled, ...props }, ref) => {
    const context = React.useContext(RadioGroupContext);
    const isChecked = context.value === value;
    const itemId = id || `${context.name || "radio"}-${value}`;

    const handleClick = () => {
      if (!disabled && context.onValueChange) {
        context.onValueChange(value);
      }
    };

    const baseClassName = cn(
      "aspect-square h-5 w-5 rounded-full border-2 text-terracotta ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
      isChecked
        ? "border-terracotta bg-terracotta/10"
        : "border-charcoal/20 hover:border-charcoal/40",
      className
    );

    if (isChecked) {
      return (
        <button
          ref={ref}
          type="button"
          role="radio"
          aria-checked="true"
          id={itemId}
          disabled={disabled}
          onClick={handleClick}
          className={baseClassName}
          {...props}
        >
          <Circle className="h-3 w-3 fill-current text-current m-auto" />
        </button>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked="false"
        id={itemId}
        disabled={disabled}
        onClick={handleClick}
        className={baseClassName}
        {...props}
      >
      </button>
    );
  }
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };

