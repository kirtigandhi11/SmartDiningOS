"use client";

import { useQuery } from "@tanstack/react-query";
import { MenuItem } from "@prisma/client";
import { fetchMenuItems, fetchCategories } from "@/lib/api/menu";
import { MenuItemCard } from "./menu-item-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Filter } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface MobileMenuViewProps {
  restaurantId?: string;
  onItemClick?: (item: MenuItem) => void;
  showActions?: boolean;
}

export function MobileMenuView({
  restaurantId,
  onItemClick,
  showActions = true,
}: MobileMenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDietaryTypes, setSelectedDietaryTypes] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: () => fetchCategories(restaurantId),
  });

  const categories = categoriesData || [];

  // Fetch menu items
  const { data, isLoading, error } = useQuery({
    queryKey: [
      "menu-items",
      restaurantId,
      selectedCategory,
      Array.from(selectedDietaryTypes),
      searchQuery,
    ],
    queryFn: () =>
      fetchMenuItems({
        restaurantId,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        dietaryType:
          selectedDietaryTypes.size > 0
            ? Array.from(selectedDietaryTypes)[0]
            : undefined,
        page: 1,
        limit: 50,
      }),
  });

  // Filter by search query and dietary types on client side
  const filteredItems =
    data?.items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDietary =
        selectedDietaryTypes.size === 0 ||
        selectedDietaryTypes.has(item.dietaryType);

      return matchesSearch && matchesDietary;
    }) || [];

  const toggleDietaryFilter = (type: string) => {
    setSelectedDietaryTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  // Scroll category into view when selected
  useEffect(() => {
    if (scrollRef.current) {
      const selectedButton = scrollRef.current.querySelector(
        `[data-category="${selectedCategory}"]`
      ) as HTMLElement;
      if (selectedButton) {
        selectedButton.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [selectedCategory]);

  const dietaryTypes = [
    { value: "VEG", label: "Veg", color: "bg-green-100 text-green-800" },
    { value: "NON_VEG", label: "Non-Veg", color: "bg-red-100 text-red-800" },
    { value: "VEGAN", label: "Vegan", color: "bg-emerald-100 text-emerald-800" },
  ];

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
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-charcoal/40" />
        <Input
          placeholder="Search menu items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-14 text-base bg-white border-charcoal/10"
        />
      </div>

      {/* Swipeable Category Tabs */}
      <div className="relative">
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {/* All Category */}
          <motion.button
            data-category="all"
            onClick={() => setSelectedCategory("all")}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "shrink-0 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 min-h-[48px] flex items-center justify-center",
              selectedCategory === "all"
                ? "bg-terracotta text-white shadow-md"
                : "bg-white border-2 border-charcoal/20 text-charcoal hover:border-terracotta/50"
            )}
          >
            All
          </motion.button>

          {/* Category Buttons */}
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <motion.button
                key={category}
                data-category={category}
                onClick={() => setSelectedCategory(category)}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "shrink-0 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 min-h-[48px] flex items-center justify-center whitespace-nowrap",
                  isSelected
                    ? "bg-terracotta text-white shadow-md"
                    : "bg-white border-2 border-charcoal/20 text-charcoal hover:border-terracotta/50"
                )}
              >
                {category}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Dietary Filters Toggle Chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className="h-10 px-4"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-2 flex-wrap"
            >
              {dietaryTypes.map((type) => {
                const isActive = selectedDietaryTypes.has(type.value);
                return (
                  <motion.button
                    key={type.value}
                    onClick={() => toggleDietaryFilter(type.value)}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 min-h-[40px] flex items-center justify-center",
                      isActive
                        ? `${type.color} shadow-md border-2 border-current`
                        : "bg-white border-2 border-charcoal/20 text-charcoal hover:border-charcoal/40"
                    )}
                  >
                    {type.label}
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active Filters Display */}
      {selectedDietaryTypes.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 flex-wrap"
        >
          {Array.from(selectedDietaryTypes).map((type) => {
            const typeInfo = dietaryTypes.find((t) => t.value === type);
            return (
              <Badge
                key={type}
                variant="secondary"
                className="px-3 py-1 text-xs"
              >
                {typeInfo?.label || type}
                <button
                  onClick={() => toggleDietaryFilter(type)}
                  className="ml-2 hover:text-destructive"
                  aria-label={`Remove ${type} filter`}
                >
                  ×
                </button>
              </Badge>
            );
          })}
        </motion.div>
      )}

      {/* Menu Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No menu items found</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid gap-4 grid-cols-1 sm:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  opacity: { duration: 0.2 },
                  layout: { type: "spring", stiffness: 300, damping: 30 },
                  scale: { duration: 0.2 },
                  delay: index * 0.05,
                }}
              >
                <MenuItemCard
                  item={item}
                  onAddToCart={onItemClick}
                  showActions={showActions}
                  priority={index < 4 && item.image !== null}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

