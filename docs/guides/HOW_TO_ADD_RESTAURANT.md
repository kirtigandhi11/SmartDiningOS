# How to Add a Restaurant in SmartDiningOS

## 📋 Overview

This guide explains how to add a new restaurant to your SmartDiningOS system. You can add restaurants through the admin interface or programmatically.

---

## 🎯 Method 1: Using the Admin Interface (Recommended)

This is the easiest way to add a restaurant through the web interface.

### Steps:

1. **Login as Admin**
   - Go to: `http://localhost:3000/auth/login`
   - Email: `admin@smartdiningos.com`
   - Password: `Admin@1234`

2. **Navigate to Restaurant Management**
   - Go to: `http://localhost:3000/restaurants`
   - Or click on "Restaurants" in the admin navigation menu

3. **Click "Add Restaurant"**
   - You'll see a button in the top right: "Add Restaurant"
   - Click it to open the restaurant creation form

4. **Fill in Restaurant Details**
   - **Restaurant Name** * (Required)
     - Example: "SmartDining Restaurant"
   - **Address** (Optional)
     - Example: "123 Main Street, City, State"
   - **Phone Number** (Optional)
     - Example: "+1234567890"
   - **Email** (Optional)
     - Example: "info@restaurant.com"
   - **Logo URL** (Optional)
     - Example: "https://example.com/logo.png"
   - **Currency** (Optional)
     - Example: "USD", "INR", "EUR"
   - **Timezone** (Optional)
     - Example: "America/New_York", "Asia/Kolkata"

5. **Click "Create Restaurant"**
   - The restaurant will be created and you'll see a success message
   - The new restaurant will appear in the restaurants list

### Example Restaurant Data:
```json
{
  "name": "SmartDining Restaurant",
  "address": "123 Main Street, New York, NY 10001",
  "phone": "+1-234-567-8900",
  "email": "info@smartdining.com",
  "logo": "https://example.com/logo.png",
  "settings": {
    "currency": "USD",
    "timezone": "America/New_York"
  }
}
```

---

## 🔧 Method 2: Using the API (For Developers)

You can also create restaurants programmatically using the API endpoint.

### API Endpoint:
```
POST /api/restaurants
```

### Authentication:
- Requires admin session (login first)
- Include session cookie in request

### Request Body:
```json
{
  "name": "Restaurant Name",
  "address": "123 Main Street, City",
  "phone": "+1234567890",
  "email": "info@restaurant.com",
  "logo": "https://example.com/logo.png",
  "settings": {
    "currency": "USD",
    "timezone": "America/New_York"
  }
}
```

### Example using cURL:
```bash
# First, login to get session cookie
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@smartdiningos.com",
    "password": "Admin@1234"
  }' \
  -c cookies.txt

# Then create restaurant
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "My Restaurant",
    "address": "123 Main St",
    "phone": "+1234567890",
    "email": "info@restaurant.com"
  }'
```

### Example using JavaScript/TypeScript:
```typescript
import { createRestaurant } from "@/lib/api/restaurants";

const newRestaurant = await createRestaurant({
  name: "My Restaurant",
  address: "123 Main Street, City",
  phone: "+1234567890",
  email: "info@restaurant.com",
  logo: "https://example.com/logo.png",
  settings: {
    currency: "USD",
    timezone: "America/New_York",
  },
});

console.log("Restaurant created:", newRestaurant);
```

---

## 🗄️ Method 3: Using Database Seed (For Initial Setup)

If you're setting up the system for the first time, you can use the seed script.

### Steps:

1. **Edit the seed file** (`prisma/seed.ts`)
   - Add your restaurant data to the seed function

2. **Run the seed command**:
```bash
npx prisma db seed
```

### Example seed data:
```typescript
const restaurant = await prisma.restaurant.create({
  data: {
    name: "SmartDining Restaurant",
    address: "123 Main Street, City",
    phone: "+1234567890",
    email: "info@smartdining.com",
    settings: {
      currency: "USD",
      timezone: "America/New_York",
    },
  },
});
```

---

## 📝 Restaurant Fields Explained

### Required Fields
- **name** (String): The restaurant's name. Must be at least 1 character.

### Optional Fields
- **address** (String): Physical address of the restaurant
- **phone** (String): Contact phone number
- **email** (String): Contact email address (must be valid email format if provided)
- **logo** (String): URL to restaurant logo image (must be valid URL if provided)
- **settings** (Object): Restaurant settings
  - **currency** (String): Currency code (e.g., "USD", "INR", "EUR")
  - **timezone** (String): Timezone identifier (e.g., "America/New_York", "Asia/Kolkata")

---

## ✅ After Creating a Restaurant

Once you've created a restaurant, you can:

1. **Add Menu Items**
   - Go to `/menu` to add items to the restaurant's menu

2. **Add Tables**
   - Go to `/tables` to create tables for the restaurant

3. **View Orders**
   - Go to `/orders` to see orders for the restaurant

4. **Generate QR Codes**
   - Go to `/tables` and generate QR codes for each table

---

## 🔄 Editing a Restaurant

### Using Admin Interface:
1. Go to `/restaurants`
2. Click "Edit" on the restaurant card
3. Update the fields
4. Click "Update Restaurant"

### Using API:
```typescript
import { updateRestaurant } from "@/lib/api/restaurants";

await updateRestaurant(restaurantId, {
  name: "Updated Name",
  phone: "+9876543210",
});
```

---

## 🗑️ Deleting a Restaurant

### Using Admin Interface:
1. Go to `/restaurants`
2. Click "Delete" on the restaurant card
3. Confirm deletion in the dialog

**⚠️ Warning**: Deleting a restaurant will also delete:
- All menu items
- All tables
- All orders
- All associated data

### Using API:
```typescript
import { deleteRestaurant } from "@/lib/api/restaurants";

await deleteRestaurant(restaurantId);
```

---

## 🎨 Adding a Restaurant Logo

### Option 1: Use a URL
- Provide a direct URL to an image
- Example: `https://example.com/logo.png`

### Option 2: Upload an Image
1. Use the image upload feature (if available)
2. Upload to `/api/upload`
3. Use the returned URL in the logo field

### Recommended Logo Specifications:
- **Format**: PNG, JPG, or SVG
- **Size**: 200x200px to 500x500px
- **Aspect Ratio**: 1:1 (square)
- **File Size**: Under 500KB

---

## 🌍 Currency and Timezone Settings

### Common Currencies:
- `USD` - US Dollar
- `INR` - Indian Rupee
- `EUR` - Euro
- `GBP` - British Pound
- `JPY` - Japanese Yen

### Common Timezones:
- `America/New_York` - Eastern Time (US)
- `America/Chicago` - Central Time (US)
- `America/Los_Angeles` - Pacific Time (US)
- `Asia/Kolkata` - India Standard Time
- `Europe/London` - UK Time
- `Asia/Tokyo` - Japan Time

---

## 🔍 Viewing All Restaurants

### Using Admin Interface:
- Go to `/restaurants` to see all restaurants in a grid view

### Using API:
```typescript
import { fetchRestaurants } from "@/lib/api/restaurants";

const { restaurants } = await fetchRestaurants();
console.log("All restaurants:", restaurants);
```

---

## 🐛 Troubleshooting

### Error: "Unauthorized"
- **Solution**: Make sure you're logged in as an ADMIN user

### Error: "Validation failed"
- **Solution**: Check that all required fields are filled and email/logo URLs are valid

### Error: "Restaurant not found"
- **Solution**: Verify the restaurant ID is correct

### Error: "Cannot delete restaurant"
- **Solution**: Remove all associated data (menu items, tables, orders) first, or the system will handle cascade deletion

---

## 📚 Related Documentation

- **Menu Management**: See how to add menu items to your restaurant
- **Table Management**: See how to create tables for your restaurant
- **Order Management**: See how to manage orders

---

## ✅ Quick Checklist

Before using your restaurant:
- [ ] Restaurant created
- [ ] Restaurant name set
- [ ] Contact information added (optional but recommended)
- [ ] Logo uploaded (optional)
- [ ] Currency and timezone configured
- [ ] Menu items added
- [ ] Tables created
- [ ] QR codes generated

---

**Last Updated**: [Current Date]
**Version**: 1.0

