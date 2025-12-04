/**
 * Optimized Menu List Component
 * Features:
 * - Code splitting for menu items
 * - Lazy loading with intersection observer
 * - Optimized image loading
 */

"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { MenuItem } from "@prisma/client";
import { fetchMenuItems } from "@/lib/api/menu";
import { CategorySelector } from "./category-selector";
import { EnhancedDietarySelector } from "./enhanced-dietary-selector";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { useMenuSocket } from "@/hooks/use-menu-socket";
import type { Allergen } from "@/lib/services/allergen-detection";
import {
  checkMenuItemAllergens,
  isVegan,
  isGlutenFree,
} from "@/lib/services/allergen-detection";

// Lazy load menu item card for code splitting
const MenuItemCard = dynamic(() => import("./menu-item-card").then((mod) => ({ default: mod.MenuItemCard })), {
  loading: () => (
    <div className="h-64 bg-muted animate-pulse rounded-lg" />
  ),
  ssr: false,
});

interface OptimizedMenuListProps {
  restaurantId?: string;
  userId?: string;
  onItemClick?: (item: MenuItem) => void;
  onEdit?: (item: MenuItem) => void;
  onDelete?: (itemId: string) => void;
  onDuplicate?: (item: MenuItem) => void;
  showActions?: boolean;
  showAdminActions?: boolean;
  enableBulkSelection?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (itemIds: string[]) => void;
}

export function OptimizedMenuList({
  restaurantId,
  userId,
  onItemClick,
  onEdit,
  onDelete,
  onDuplicate,
  showActions = true,
  showAdminActions = false,
  enableBulkSelection = false,
  selectedItems = [],
  onSelectionChange,
}: OptimizedMenuListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDietaryType, setSelectedDietaryType] = useState<string>("all");
  const [selectedAllergens, setSelectedAllergens] = useState<Allergen[]>([]);
  const [isVeganOnly, setIsVeganOnly] = useState(false);
  const [isGlutenFreeOnly, setIsGlutenFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  // Real-time menu updates via Socket.io
  const { isConnected } = useMenuSocket(restaurantId);

  const { data, isLoading, error } = useQuery({
    queryKey: [
      "menu-items",
      restaurantId,
      selectedCategory,
      selectedDietaryType,
      searchQuery,
      page,
    ],
    queryFn: () =>
      fetchMenuItems({
        restaurantId,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        dietaryType: selectedDietaryType !== "all" ? selectedDietaryType : undefined,
        page,
        limit: 12,
      }),
    staleTime: 30 * 1000, // Cache for 30 seconds
  });

  // Client-side filtering for allergens, vegan, gluten-free
  const filteredItems = useMemo(() => {
    if (!data?.items) return [];

    return data.items.filter((item) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // Allergen filter
      if (selectedAllergens.length > 0) {
        const allergenCheck = checkMenuItemAllergens(item, selectedAllergens);
        if (allergenCheck.contains) return false;
      }

      // Vegan filter
      if (isVeganOnly && !isVegan(item)) {
        return false;
      }

      // Gluten-free filter
      if (isGlutenFreeOnly && !isGlutenFree(item)) {
        return false;
      }

      return true;
    });
  }, [
    data?.items,
    searchQuery,
    selectedAllergens,
    isVeganOnly,
    isGlutenFreeOnly,
  ]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Failed to load menu items</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Real-time indicator */}
      {isConnected && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
          Live updates enabled
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-charcoal/40" />
          <Input
            id="menu-search"
            name="menu-search"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-base bg-white border-charcoal/10"
          />
        </div>
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <CategorySelector
              restaurantId={restaurantId}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              variant="default"
              showLabel={true}
            />
          </div>
          <EnhancedDietarySelector
            selectedDietaryType={selectedDietaryType}
            onDietaryTypeChange={setSelectedDietaryType}
            selectedAllergens={selectedAllergens}
            onAllergensChange={setSelectedAllergens}
            isVeganOnly={isVeganOnly}
            onVeganOnlyChange={setIsVeganOnly}
            isGlutenFreeOnly={isGlutenFreeOnly}
            onGlutenFreeOnlyChange={setIsGlutenFreeOnly}
            showAllergenFilter={true}
            showVeganFilter={true}
            showGlutenFreeFilter={true}
          />
        </div>
      </div>

      {/* Menu Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No menu items found</p>
        </div>
      ) : (
        <>
          {enableBulkSelection && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-md">
              <span className="text-sm text-muted-foreground">
                {selectedItems.length} item(s) selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => onSelectionChange?.([])}
                  disabled={selectedItems.length === 0}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Clear Selection
                </button>
                <button
                  onClick={() =>
                    onSelectionChange?.(filteredItems.map((item) => item.id))
                  }
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Select All
                </button>
              </div>
            </div>
          )}
          <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item, index) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAddToCart={onItemClick}
                onEdit={onEdit}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
                showActions={showActions}
                showAdminActions={showAdminActions}
                isSelected={enableBulkSelection && selectedItems.includes(item.id)}
                onSelect={
                  enableBulkSelection
                    ? (selected) => {
                        if (selected) {
                          onSelectionChange?.([...selectedItems, item.id]);
                        } else {
                          onSelectionChange?.(
                            selectedItems.filter((id) => id !== item.id)
                          );
                        }
                      }
                    : undefined
                }
                priority={index < 4 && item.image !== null}
              />
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border rounded-md disabled:opacity-50"
              >
                Previous
              </button>
              <span className="flex items-center px-4">
                Page {page} of {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="px-4 py-2 border rounded-md disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

