# Intelligent Menu System - Setup Guide

## Quick Start

### 1. Install Required Dependencies

```bash
npm install @radix-ui/react-checkbox @radix-ui/react-popover
```

### 2. Environment Variables

Add to `.env`:

```env
# Socket.io Configuration
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

### 3. Initialize Socket.io Server

For Next.js App Router, you'll need to set up Socket.io in a custom server or use a separate Node.js server. 

**Option A: Custom Server (Recommended for development)**

Create `server.js` in the root:

```javascript
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { initializeMenuSocket } = require('./lib/services/menu-socket');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  // Initialize Socket.io
  initializeMenuSocket(server);

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on http://localhost:3000');
  });
});
```

Update `package.json`:

```json
{
  "scripts": {
    "dev": "node server.js",
    "start": "node server.js"
  }
}
```

**Option B: Separate Socket Server (Recommended for production)**

Run Socket.io on a separate port and configure accordingly.

### 4. Update Menu Components

Replace existing menu list with optimized version:

```tsx
// Before
import { MenuList } from "@/components/menu/menu-list";

// After  
import { OptimizedMenuList } from "@/components/menu/optimized-menu-list";
```

### 5. Add Chef Recommendations

```tsx
import { ChefRecommendations } from "@/components/menu/chef-recommendations";

<ChefRecommendations
  userId={userId}
  restaurantId={restaurantId}
  limit={5}
  onItemClick={handleItemClick}
/>
```

## Features Implemented

✅ **Real-time Updates** - Socket.io integration for live menu updates  
✅ **Allergen Detection** - Ingredient-level allergen detection  
✅ **Dietary Filters** - Enhanced filtering with vegan/gluten-free options  
✅ **AI Recommendations** - Collaborative filtering algorithm  
✅ **Code Splitting** - Dynamic imports for better performance  
✅ **Image Optimization** - Lazy loading with Next.js Image  
✅ **Edge Caching** - React Query caching configuration  

## File Structure

```
lib/
  services/
    menu-socket.ts          # Socket.io server functions
    allergen-detection.ts   # Allergen detection logic
    chef-recommendations.ts # AI recommendation engine

hooks/
  use-menu-socket.ts        # Client-side Socket.io hook

components/
  menu/
    optimized-menu-list.tsx      # Optimized menu list
    enhanced-dietary-selector.tsx # Advanced dietary filters
    chef-recommendations.tsx      # Recommendation component

app/api/
  menu/items/
    route.ts                # Updated with socket events
    [id]/route.ts           # Updated with socket events
  recommendations/
    route.ts                # Recommendation API
```

## Testing

1. **Test Real-time Updates:**
   - Open menu in two browser windows
   - Update a menu item in admin panel
   - Verify both windows update automatically

2. **Test Allergen Detection:**
   - Select allergens in filter
   - Verify items containing allergens are hidden

3. **Test Recommendations:**
   - Place some orders
   - Check recommendations appear based on order history

## Troubleshooting

**Socket.io not connecting:**
- Verify `NEXT_PUBLIC_ENABLE_WEBSOCKET=true` in `.env`
- Check Socket.io server is initialized
- Check browser console for connection errors

**Recommendations not showing:**
- Ensure user has order history
- Check API endpoint is accessible
- Verify userId is passed correctly

**Allergen detection not working:**
- Ensure menu items have ingredients linked
- Check Inventory model has ingredient names
- Verify allergen detection service is imported correctly

