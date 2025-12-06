"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DietarySelectorProps {
  selectedDietaryType: string;
  onDietaryTypeChange: (type: string) => void;
}

export function DietarySelector({
  selectedDietaryType,
  onDietaryTypeChange,
}: DietarySelectorProps) {
  const dietaryTypes = [
    { value: "all", label: "All", icon: "🍽️" },
    { value: "VEG", label: "Vegetarian", icon: "🟢" },
    { value: "NON_VEG", label: "Non-Veg", icon: "🔴" },
    { value: "VEGAN", label: "Vegan", icon: "🌱" },
    { value: "OTHER", label: "Other", icon: "⚪" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {dietaryTypes.map((type) => (
        <Button
          key={type.value}
          variant={selectedDietaryType === type.value ? "default" : "outline"}
          size="sm"
          onClick={() => onDietaryTypeChange(type.value)}
          className={cn(
            "transition-all duration-200",
            selectedDietaryType === type.value && "shadow-micro"
          )}
        >
          <span className="mr-1.5">{type.icon}</span>
          {type.label}
        </Button>
      ))}
    </div>
  );
}

