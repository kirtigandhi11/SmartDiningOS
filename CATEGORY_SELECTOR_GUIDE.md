# CategorySelector Component Guide

## 📋 Overview

The `CategorySelector` component is a reusable UI component that displays category filter buttons. It allows users to filter menu items by category.

**Location:** `components/menu/category-selector.tsx`

---

## 🎯 Features

- ✅ Fetches categories dynamically from the API
- ✅ Shows "All" button to display all items
- ✅ Displays each category as a clickable button
- ✅ Highlights the selected category
- ✅ Loading state while fetching categories
- ✅ Responsive design with flex-wrap

---

## 📝 Component Props

```typescript
interface CategorySelectorProps {
  restaurantId?: string;        // Optional: Filter categories by restaurant
  selectedCategory: string;      // Currently selected category ("all" or category name)
  onCategoryChange: (category: string) => void;  // Callback when category changes
}
```

---

## 🔧 How It Works

### 1. **Data Fetching**
- Uses React Query to fetch categories from `/api/menu/categories`
- Automatically refetches when `restaurantId` changes
- Shows loading spinner while fetching

### 2. **Category Display**
- Always shows "All" button first
- Then displays all available categories as buttons
- Selected category is highlighted with "default" variant
- Unselected categories use "outline" variant

### 3. **User Interaction**
- Clicking a category button calls `onCategoryChange(category)`
- Clicking "All" calls `onCategoryChange("all")`
- Parent component handles the actual filtering

---

## 💻 Usage Example

### In MenuList Component:

```typescript
import { CategorySelector } from "./category-selector";

function MenuList() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  return (
    <div>
      <CategorySelector
        restaurantId={restaurantId}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      {/* Menu items filtered by selectedCategory */}
    </div>
  );
}
```

### Full Example:

```typescript
"use client";

import { useState } from "react";
import { CategorySelector } from "@/components/menu/category-selector";

export function MyMenuComponent() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const restaurantId = "your-restaurant-id";

  return (
    <div>
      <h2>Filter by Category</h2>
      <CategorySelector
        restaurantId={restaurantId}
        selectedCategory={selectedCategory}
        onCategoryChange={(category) => {
          setSelectedCategory(category);
          // Your filtering logic here
        }}
      />
    </div>
  );
}
```

---

## 🎨 Visual Appearance

```
┌─────────────────────────────────────────┐
│ [All] [Appetizers] [Main Course]        │
│ [Desserts] [Beverages]                  │
└─────────────────────────────────────────┘
```

- **Selected button**: Solid background (default variant)
- **Unselected buttons**: Outlined (outline variant)
- **Layout**: Flex-wrap, responsive buttons
- **Size**: Small buttons (`size="sm"`)

---

## 🔄 Integration with MenuList

The `CategorySelector` is used in `MenuList` component:

```typescript
// components/menu/menu-list.tsx
<CategorySelector
  restaurantId={restaurantId}
  selectedCategory={selectedCategory}
  onCategoryChange={setSelectedCategory}
/>
```

The `MenuList` component then filters menu items based on `selectedCategory`:

```typescript
const filteredItems = data?.items.filter((item) =>
  selectedCategory === "all" || item.category === selectedCategory
) || [];
```

---

## 🛠️ Customization

### Change Button Size

```typescript
<Button size="lg">  // Instead of size="sm"
```

### Change Layout

```typescript
// Vertical layout
<div className="flex flex-col gap-2">
  {/* buttons */}
</div>

// Grid layout
<div className="grid grid-cols-3 gap-2">
  {/* buttons */}
</div>
```

### Add Custom Styling

```typescript
<Button
  className={cn(
    "custom-class",
    selectedCategory === category && "bg-custom-color"
  )}
>
```

---

## 📊 Data Flow

```
1. Component mounts
   ↓
2. React Query fetches categories from API
   ↓
3. Categories displayed as buttons
   ↓
4. User clicks category button
   ↓
5. onCategoryChange callback fired
   ↓
6. Parent component updates selectedCategory state
   ↓
7. Menu items filtered by selected category
```

---

## 🐛 Troubleshooting

### Categories Not Loading?
- Check that `restaurantId` is correct
- Verify API endpoint `/api/menu/categories` is working
- Check browser console for errors

### Categories Not Updating?
- Ensure React Query cache is invalidated when categories change
- Check that `restaurantId` prop is updating correctly

### "All" Button Not Working?
- Make sure parent component handles "all" as a special case
- Verify filtering logic includes `selectedCategory === "all"`

---

## 📝 Component Code

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/api/menu";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function CategorySelector({
  restaurantId,
  selectedCategory,
  onCategoryChange,
}: CategorySelectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: () => fetchCategories(restaurantId),
  });

  const categories = data || [];

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading categories...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategory === "all" ? "default" : "outline"}
        size="sm"
        onClick={() => onCategoryChange("all")}
      >
        All
      </Button>
      {categories.map((category) => (
        <Button
          key={category}
          variant={selectedCategory === category ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category)}
        >
          {category}
        </Button>
      ))}
    </div>
  );
}
```

---

## 🎯 Best Practices

1. **Always include "All" option** - Users should be able to see all items
2. **Handle loading state** - Show spinner while categories load
3. **Empty state** - Consider what to show if no categories exist
4. **Accessibility** - Buttons are keyboard accessible by default
5. **Performance** - React Query caches categories automatically

---

*Last Updated: Phase 2 Complete*

