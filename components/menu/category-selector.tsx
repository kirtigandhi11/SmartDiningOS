"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/api/menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategorySelectorProps {
  restaurantId?: string;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  variant?: "default" | "compact" | "pills";
  showLabel?: boolean;
}

export function CategorySelector({
  restaurantId,
  selectedCategory,
  onCategoryChange,
  variant = "default",
  showLabel = true,
}: CategorySelectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: () => fetchCategories(restaurantId),
  });

  const categories = data || [];

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-2">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading categories...</span>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="flex items-center gap-2 py-2">
        <span className="text-sm text-muted-foreground">No categories available</span>
      </div>
    );
  }

  const isCompact = variant === "compact";
  const isPills = variant === "pills";

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center gap-2 mb-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Categories</span>
        </div>
      )}

      <div className={cn(
        "flex gap-2 overflow-x-auto pb-2 scrollbar-hide",
        isPills && "flex-wrap",
        !isPills && "scroll-smooth"
      )}>
        {/* All button */}
        <button
          onClick={() => onCategoryChange("all")}
          className={cn(
            "shrink-0 transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-md",
            isPills
              ? cn(
                  "px-4 py-2 rounded-full text-sm font-medium",
                  selectedCategory === "all"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )
              : isCompact
              ? cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium",
                  selectedCategory === "all"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )
              : cn(
                  "px-4 py-2 rounded-lg text-sm font-medium min-w-[80px]",
                  selectedCategory === "all"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card border border-border text-card-foreground hover:bg-accent/50 hover:border-primary/30"
                )
          )}
          aria-label="All categories"
        >
          <span className="whitespace-nowrap flex items-center gap-2">
            All
            {selectedCategory === "all" && !isPills && (
              <Badge variant="secondary" className="text-xs">
                {categories.length}
              </Badge>
            )}
          </span>
        </button>

        {/* Category buttons */}
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          
          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={cn(
                "shrink-0 transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-md",
                isPills
                  ? cn(
                      "px-4 py-2 rounded-full text-sm font-medium",
                      isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )
                  : isCompact
                  ? cn(
                      "px-3 py-1.5 rounded-md text-xs font-medium",
                      isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )
                  : cn(
                      "px-4 py-2 rounded-lg text-sm font-medium min-w-[100px]",
                      isSelected
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card border border-border text-card-foreground hover:bg-accent/50 hover:border-primary/30"
                    )
              )}
              aria-label={`Filter by ${category}`}
              title={category}
            >
              <span className="whitespace-nowrap">{category}</span>
            </button>
          );
        })}
      </div>

      {/* Clear filter button */}
      {selectedCategory !== "all" && (
        <div className="mt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCategoryChange("all")}
            className="h-8 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3 mr-1" />
            Clear filter
          </Button>
        </div>
      )}
    </div>
  );
}
