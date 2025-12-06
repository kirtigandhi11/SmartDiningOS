# 💻 Cloudflare API Usage Examples

Practical examples for using Cloudflare API in SmartDiningOS.

## 🚀 Quick Start

### Using Helper Functions (Recommended)

```typescript
import { purgeMenuCache, purgeOrderCache } from '@/lib/utils/cloudflare-cache';

// After updating menu items
await purgeMenuCache();

// After order updates
await purgeOrderCache();
```

### Using Service Directly

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

// Purge cache by tags
await cloudflareService.purgeCacheByTags(['menu', 'prices']);

// Get DNS records
const records = await cloudflareService.getDNSRecords();
```

---

## 📝 API Routes Usage

### 1. Purge Cache

**Endpoint:** `POST /api/admin/cloudflare/purge`

**Purge all cache:**
```typescript
const response = await fetch('/api/admin/cloudflare/purge', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ purgeAll: true }),
});
```

**Purge by tags:**
```typescript
const response = await fetch('/api/admin/cloudflare/purge', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tags: ['menu', 'prices'],
  }),
});
```

**Purge specific URLs:**
```typescript
const response = await fetch('/api/admin/cloudflare/purge', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    urls: [
      'https://smartdiningos.com/menu',
      'https://smartdiningos.com/prices',
    ],
  }),
});
```

### 2. DNS Management

**Get all DNS records:**
```typescript
const response = await fetch('/api/admin/cloudflare/dns');
const data = await response.json();
console.log('DNS Records:', data.records);
```

**Create DNS record:**
```typescript
const response = await fetch('/api/admin/cloudflare/dns', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'A',
    name: 'api',
    content: '192.0.2.1',
    proxied: true,
    ttl: 3600,
  }),
});
```

### 3. Zone Information

**Get zone info:**
```typescript
const response = await fetch('/api/admin/cloudflare/zone');
const data = await response.json();
console.log('Zone:', data.zone);
```

**Get zone info with analytics:**
```typescript
const response = await fetch('/api/admin/cloudflare/zone?analytics=true');
const data = await response.json();
console.log('Analytics:', data.analytics);
```

---

## 🎯 Real-World Integration Examples

### Example 1: Purge Cache After Menu Update

**In your menu update API route:**

```typescript
// app/api/admin/menu/route.ts
import { purgeMenuCache } from '@/lib/utils/cloudflare-cache';

export async function PUT(request: Request) {
  // Update menu in database
  const menu = await updateMenu(/* ... */);
  
  // Purge cache after update
  await purgeMenuCache();
  
  return Response.json({ success: true, menu });
}
```

### Example 2: Purge Cache After Order Status Change

**In your order update API route:**

```typescript
// app/api/admin/orders/route.ts
import { purgeOrderCache } from '@/lib/utils/cloudflare-cache';

export async function PATCH(request: Request) {
  const { orderId, status } = await request.json();
  
  // Update order status
  await updateOrderStatus(orderId, status);
  
  // Purge cache
  await purgeOrderCache();
  
  return Response.json({ success: true });
}
```

### Example 3: Server Action with Cache Purge

**In a Server Action:**

```typescript
// app/actions/menu.ts
'use server';

import { purgeMenuCache } from '@/lib/utils/cloudflare-cache';

export async function updateMenuItem(itemId: string, data: any) {
  // Update in database
  const item = await prisma.menuItem.update({
    where: { id: itemId },
    data,
  });
  
  // Purge cache
  await purgeMenuCache();
  
  return item;
}
```

### Example 4: React Component with Cache Purge

**In a React component:**

```typescript
'use client';

import { purgeMenuCache } from '@/lib/utils/cloudflare-cache';

export function MenuEditor() {
  const handleSave = async () => {
    // Save menu changes
    await fetch('/api/admin/menu', { method: 'PUT', ... });
    
    // Purge cache
    await fetch('/api/admin/cloudflare/purge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags: ['menu'] }),
    });
  };
  
  return <button onClick={handleSave}>Save Menu</button>;
}
```

---

## 🔧 Advanced Usage

### Custom Cache Tags

When creating cache tags, use consistent naming:

```typescript
// Good: Consistent naming
await cloudflareService.purgeCacheByTags([
  'menu',
  'menu:restaurant:123',
  'menu:category:appetizers',
]);

// Bad: Inconsistent naming
await cloudflareService.purgeCacheByTags([
  'menu',
  'restaurant-menu-123',
  'appetizers',
]);
```

### Batch Operations

```typescript
// Purge multiple tag groups
const purgePromises = [
  cloudflareService.purgeCacheByTags(['menu']),
  cloudflareService.purgeCacheByTags(['prices']),
  cloudflareService.purgeCacheByTags(['restaurants']),
];

await Promise.all(purgePromises);
```

### Error Handling

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

async function safePurgeCache(tags: string[]) {
  if (!cloudflareService.isConfigured()) {
    console.warn('Cloudflare not configured');
    return;
  }

  try {
    await cloudflareService.purgeCacheByTags(tags);
    console.log('Cache purged successfully');
  } catch (error) {
    console.error('Cache purge failed:', error);
    // Don't throw - cache purge failure shouldn't break the app
  }
}
```

---

## 📊 Monitoring Cache Performance

### Get Analytics

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

// Get zone analytics
const analytics = await cloudflareService.getZoneAnalytics(
  '2024-01-01T00:00:00Z',
  '2024-01-31T23:59:59Z'
);

console.log('Bandwidth:', analytics.result.totals?.bandwidth);
console.log('Requests:', analytics.result.totals?.requests);
```

### Check Cache Status

```typescript
const zoneInfo = await cloudflareService.getZoneInfo();
const zone = zoneInfo.result as any;

console.log('Zone Status:', zone.status);
console.log('Plan:', zone.plan.name);
console.log('Development Mode:', zone.development_mode);
```

---

## 🎨 Frontend Integration Example

### Admin Dashboard Component

```typescript
'use client';

import { useState } from 'react';

export function CacheControl() {
  const [loading, setLoading] = useState(false);

  const purgeAll = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/cloudflare/purge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purgeAll: true }),
      });
      const data = await res.json();
      alert(data.message || 'Cache purged!');
    } catch (error) {
      alert('Failed to purge cache');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={purgeAll} disabled={loading}>
      {loading ? 'Purging...' : 'Purge All Cache'}
    </button>
  );
}
```

---

## 🔒 Security Best Practices

1. **Add Authentication:** Protect API routes with authentication
2. **Rate Limiting:** Add rate limiting to prevent abuse
3. **Validation:** Validate all inputs before API calls
4. **Error Handling:** Never expose sensitive errors to clients

**Example Protected Route:**

```typescript
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/config';

export async function POST(request: Request) {
  // Check authentication
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Proceed with cache purge
  // ...
}
```

---

## 📚 More Examples

See the full API documentation:
- [Cloudflare API Setup](./CLOUDFLARE_API_SETUP.md)
- [Cloudflare Service Source](../../lib/services/cloudflare.service.ts)
- [Cache Utilities Source](../../lib/utils/cloudflare-cache.ts)

---

**Ready to use!** 🚀

