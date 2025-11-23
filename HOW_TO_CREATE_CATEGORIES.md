# How to Create Categories in SmartDiningOS

## 📋 Overview

In SmartDiningOS, **categories are automatically created** when you create a menu item with a new category name. Categories are stored as strings in the menu items, not as separate entities.

---

## 🎯 Method 1: Create Category While Creating Menu Item (Recommended)

This is the easiest and most common way to create categories:

### Steps:

1. **Navigate to Menu Management**
   - Go to: `http://localhost:3000/menu`
   - Login as admin if needed

2. **Click "Add Menu Item"**
   - You'll see a form with fields including "Category"

3. **Enter a New Category Name**
   - In the "Category" field, type a new category name (e.g., "Appetizers", "Main Course", "Desserts")
   - The category will be automatically created when you save the menu item

4. **Fill Other Fields and Save**
   - Complete the form (name, price, description, etc.)
   - Click "Create"
   - The category is now created and available for future menu items

### Example Categories:
- `Appetizers`
- `Main Course`
- `Desserts`
- `Beverages`
- `Salads`
- `Pizza`
- `Pasta`
- `Soups`

---

## 🔧 Method 2: Using the API (For Developers)

You can also create categories programmatically using the API:

### API Endpoint:
```
POST /api/categories
```

### Request Body:
```json
{
  "name": "Appetizers",
  "restaurantId": "your-restaurant-id"
}
```

### Example using cURL:
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Appetizers",
    "restaurantId": "clx1234567890"
  }'
```

**Note:** This endpoint currently only validates the category name. The category is actually created when you use it in a menu item.

---

## 📝 How Categories Work

1. **Categories are Dynamic**: They're created automatically when first used in a menu item
2. **Case Sensitive**: "Appetizers" and "appetizers" are different categories
3. **Restaurant-Specific**: Categories are filtered by restaurant ID
4. **Auto-Populated**: When creating new menu items, existing categories appear in a dropdown

---

## 🎨 Best Practices

1. **Use Consistent Naming**: 
   - ✅ Good: "Main Course", "Appetizers", "Desserts"
   - ❌ Bad: "main course", "Main course", "MAIN COURSE" (inconsistent)

2. **Keep It Simple**: 
   - Use clear, descriptive names
   - Avoid special characters when possible

3. **Plan Your Categories**: 
   - Think about your menu structure before creating items
   - Common categories: Appetizers, Main Course, Desserts, Beverages, Salads

---

## 🔍 Viewing Existing Categories

### Via UI:
1. Go to `/menu`
2. When creating/editing a menu item, the category dropdown shows all existing categories

### Via API:
```
GET /api/categories?restaurantId=your-restaurant-id
```

### Response:
```json
{
  "categories": [
    "Appetizers",
    "Main Course",
    "Desserts",
    "Beverages"
  ]
}
```

---

## 🛠️ Troubleshooting

### Category Not Appearing?
- Make sure you've created at least one menu item with that category
- Check that you're filtering by the correct restaurant ID
- Verify the category name is spelled exactly the same (case-sensitive)

### Want to Rename a Category?
- Currently, you need to:
  1. Edit all menu items with the old category name
  2. Change them to the new category name
  3. The old category will disappear if no items use it

---

## 💡 Quick Start Example

1. **Login**: `http://localhost:3000/auth/login`
   - Email: `admin@smartdiningos.com`
   - Password: `Admin@1234`

2. **Go to Menu**: `http://localhost:3000/menu`

3. **Create First Menu Item**:
   - Name: "Caesar Salad"
   - Category: "Salads" (type this - it's new!)
   - Price: 12.99
   - Click "Create"

4. **Category Created!** 
   - Now "Salads" appears in the category dropdown for future items

---

*Last Updated: Phase 2 Complete*

