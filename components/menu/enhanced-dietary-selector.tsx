"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { AlertTriangle, Filter, X } from "lucide-react";
import type { Allergen } from "@/lib/services/allergen-detection";
import { COMMON_ALLERGENS } from "@/lib/services/allergen-detection";

interface EnhancedDietarySelectorProps {
  selectedDietaryType: string;
  onDietaryTypeChange: (type: string) => void;
  selectedAllergens?: Allergen[];
  onAllergensChange?: (allergens: Allergen[]) => void;
  isVeganOnly?: boolean;
  onVeganOnlyChange?: (isVegan: boolean) => void;
  isGlutenFreeOnly?: boolean;
  onGlutenFreeOnlyChange?: (isGlutenFree: boolean) => void;
  showAllergenFilter?: boolean;
  showVeganFilter?: boolean;
  showGlutenFreeFilter?: boolean;
}

export function EnhancedDietarySelector({
  selectedDietaryType,
  onDietaryTypeChange,
  selectedAllergens = [],
  onAllergensChange,
  isVeganOnly: externalIsVeganOnly,
  onVeganOnlyChange,
  isGlutenFreeOnly: externalIsGlutenFreeOnly,
  onGlutenFreeOnlyChange,
  showAllergenFilter = true,
  showVeganFilter = true,
  showGlutenFreeFilter = true,
}: EnhancedDietarySelectorProps) {
  const [internalIsVeganOnly, setInternalIsVeganOnly] = useState(false);
  const [internalIsGlutenFreeOnly, setInternalIsGlutenFreeOnly] = useState(false);
  const [allergenFilterOpen, setAllergenFilterOpen] = useState(false);

  const isVeganOnly = externalIsVeganOnly ?? internalIsVeganOnly;
  const isGlutenFreeOnly = externalIsGlutenFreeOnly ?? internalIsGlutenFreeOnly;

  const handleVeganToggle = () => {
    const newValue = !isVeganOnly;
    if (onVeganOnlyChange) {
      onVeganOnlyChange(newValue);
    } else {
      setInternalIsVeganOnly(newValue);
    }
  };

  const handleGlutenFreeToggle = () => {
    const newValue = !isGlutenFreeOnly;
    if (onGlutenFreeOnlyChange) {
      onGlutenFreeOnlyChange(newValue);
    } else {
      setInternalIsGlutenFreeOnly(newValue);
    }
  };

  const dietaryTypes = [
    { value: "all", label: "All", icon: "🍽️" },
    { value: "VEG", label: "Vegetarian", icon: "🟢" },
    { value: "NON_VEG", label: "Non-Veg", icon: "🔴" },
    { value: "VEGAN", label: "Vegan", icon: "🌱" },
    { value: "OTHER", label: "Other", icon: "⚪" },
  ];

  const handleAllergenToggle = (allergen: Allergen) => {
    if (!onAllergensChange) return;

    const newAllergens = selectedAllergens.includes(allergen)
      ? selectedAllergens.filter((a) => a !== allergen)
      : [...selectedAllergens, allergen];

    onAllergensChange(newAllergens);
  };

  const clearAllergens = () => {
    onAllergensChange?.([]);
  };

  return (
    <div className="space-y-3">
      {/* Basic Dietary Type Selector */}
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

      {/* Advanced Filters */}
      {(showVeganFilter || showGlutenFreeFilter || showAllergenFilter) && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
          {showVeganFilter && (
            <Button
              variant={isVeganOnly ? "default" : "outline"}
              size="sm"
              onClick={handleVeganToggle}
              className="text-xs"
            >
              🌱 Vegan Only
            </Button>
          )}

          {showGlutenFreeFilter && (
            <Button
              variant={isGlutenFreeOnly ? "default" : "outline"}
              size="sm"
              onClick={handleGlutenFreeToggle}
              className="text-xs"
            >
              🌾 Gluten-Free
            </Button>
          )}

          {showAllergenFilter && onAllergensChange && (
            <Popover open={allergenFilterOpen} onOpenChange={setAllergenFilterOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant={selectedAllergens.length > 0 ? "default" : "outline"}
                  size="sm"
                  className="text-xs"
                >
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Allergens
                  {selectedAllergens.length > 0 && (
                    <Badge variant="secondary" className="ml-1.5 text-xs">
                      {selectedAllergens.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" align="start">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Avoid Allergens</h4>
                    {selectedAllergens.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearAllergens}
                        className="h-6 text-xs"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Clear
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {COMMON_ALLERGENS.map((allergen) => {
                      const isSelected = selectedAllergens.includes(allergen);
                      return (
                        <div
                          key={allergen}
                          className="flex items-center space-x-2 cursor-pointer hover:bg-muted/50 p-1.5 rounded"
                          onClick={() => handleAllergenToggle(allergen)}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleAllergenToggle(allergen)}
                          />
                          <label className="text-sm font-medium capitalize cursor-pointer flex-1">
                            {allergen.replace(/-/g, " ")}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      )}

      {/* Active Filters Display */}
      {(selectedAllergens.length > 0 || isVeganOnly || isGlutenFreeOnly) && (
        <div className="flex flex-wrap gap-2 pt-2">
          {isVeganOnly && (
            <Badge variant="secondary" className="text-xs">
              🌱 Vegan Only
            </Badge>
          )}
          {isGlutenFreeOnly && (
            <Badge variant="secondary" className="text-xs">
              🌾 Gluten-Free
            </Badge>
          )}
          {selectedAllergens.map((allergen) => (
            <Badge key={allergen} variant="secondary" className="text-xs">
              <X className="h-2.5 w-2.5 mr-1" />
              {allergen.replace(/-/g, " ")}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

