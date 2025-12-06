# Technical Specifications - SmartDiningOS

This document provides detailed technical implementation specifications for all features and systems in SmartDiningOS.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Authentication System](#authentication-system)
3. [Database Architecture](#database-architecture)
4. [Core Architecture Patterns](#core-architecture-patterns)
5. [Internationalization](#internationalization)
6. [Testing Infrastructure](#testing-infrastructure)
7. [Security Implementation](#security-implementation)
8. [Menu & QR System](#menu--qr-system)
9. [Customer Interface](#customer-interface)
10. [API Specifications](#api-specifications)
11. [Performance Optimizations](#performance-optimizations)
12. [Deployment Architecture](#deployment-architecture)

---

## Architecture Overview

### Technology Stack

**Frontend:**
- Next.js 14.2.0 (App Router)
- React 18.2.0
- TypeScript 5.5.0
- Tailwind CSS 3.4.0
- React Query 5.84.1 (Server State)
- Zustand 4.5.0 (Client State)
- Socket.io Client 4.8.1 (Real-time)

**Backend:**
- Next.js API Routes & Server Actions
- Prisma ORM 6.16.3
- PostgreSQL (Primary Database)
- Socket.io 4.8.1 (WebSocket Server)

**Authentication:**
- Auth.js v5 (formerly NextAuth.js)
- JWT with Refresh Token Rotation
- bcryptjs 3.0.2 (Password Hashing)

**Validation:**
- Zod 4.1.5 (Schema Validation)
- React Hook Form 7.52.0 (Form Management)

**Testing:**
- Vitest (Unit/Integration Tests)
- React Testing Library 14.2.0
- Playwright 1.40.0 (E2E Tests)

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Customer   │  │    Staff     │  │    Admin     │    │
│  │   Interface  │  │  Interface   │  │  Interface   │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  Next.js App │  │  Server      │  │  WebSocket   │    │
│  │    Router    │  │  Actions     │  │    Server    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Auth       │  │   Event      │  │   Validation  │    │
│  │   Service    │  │    Bus       │  │    Layer      │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Prisma     │  │   Primary    │  │   Read       │    │
│  │     ORM      │  │   Database   │  │   Replicas   │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Authentication System

### Auth.js v5 Migration

**Implementation Location:**
- `core/auth/config.ts` - Auth configuration
- `app/api/auth/[...nextauth]/route.ts` - Auth route handler
- `middleware.ts` - Route protection middleware

**Key Changes from NextAuth.js v4:**

```typescript
// Before (NextAuth.js v4)
import NextAuth from "next-auth";
import { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = { ... };

// After (Auth.js v5)
import { NextAuth } from "@auth/core";
import { NextAuthOptions } from "@auth/core/types";

export const authOptions: NextAuthOptions = {
  // Enhanced type safety
  // Better App Router integration
  // Improved session management
};
```

**Session Configuration:**
```typescript
session: {
  strategy: "jwt",
  maxAge: 30 * 24 * 60 * 60, // 30 days
  updateAge: 24 * 60 * 60,   // Update every 24 hours
},
```

### RBAC Permissions System

**Database Schema:**
```prisma
model Permission {
  id          String   @id @default(cuid())
  resource    String   // e.g., "menu", "orders", "tables"
  action      String   // e.g., "create", "read", "update", "delete"
  role        UserRole
  createdAt   DateTime @default(now())
  
  @@unique([resource, action, role])
}

model RolePermission {
  id           String     @id @default(cuid())
  role         UserRole
  permissionId String
  permission   Permission @relation(fields: [permissionId], references: [id])
  
  @@unique([role, permissionId])
}
```

**Permission Middleware:**
```typescript
// lib/middleware/permissions.ts
export function requirePermission(
  resource: string,
  action: string
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role;
    
    const hasPermission = await checkPermission(
      userRole,
      resource,
      action
    );
    
    if (!hasPermission) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
  };
}
```

**Usage in API Routes:**
```typescript
// app/api/menu/items/route.ts
export async function POST(req: NextRequest) {
  await requirePermission("menu", "create")(req);
  // ... create menu item logic
}
```

### JWT Refresh Token Rotation

**Implementation:**
```typescript
// core/auth/token-rotation.ts
export async function rotateRefreshToken(
  oldToken: string,
  userId: string
): Promise<{ accessToken: string; refreshToken: string }> {
  // 1. Validate old refresh token
  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { token: oldToken },
  });
  
  if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
    throw new Error("Invalid or expired refresh token");
  }
  
  // 2. Revoke old token
  await prisma.refreshToken.update({
    where: { id: tokenRecord.id },
    data: { revoked: true },
  });
  
  // 3. Generate new tokens
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  
  // 4. Store new refresh token
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });
  
  return { accessToken, refreshToken };
}
```

**Token Storage Schema:**
```prisma
model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  revoked   Boolean  @default(false)
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  
  @@index([userId])
  @@index([expiresAt])
}
```

---

## Database Architecture

### Soft Delete Pattern

**Schema Changes:**
```prisma
model User {
  id        String    @id @default(cuid())
  // ... other fields
  deletedAt DateTime?
  
  @@index([deletedAt])
}

model Restaurant {
  id        String    @id @default(cuid())
  // ... other fields
  deletedAt DateTime?
  
  @@index([deletedAt])
}

// Applied to all models
```

**Prisma Middleware for Auto-Filtering:**
```typescript
// lib/prisma.ts
import { Prisma } from "@prisma/client";

prisma.$use(async (params, next) => {
  // Auto-filter soft-deleted records
  if (params.action === "findMany" || params.action === "findFirst") {
    if (!params.args.where) {
      params.args.where = {};
    }
    if (!params.args.where.deletedAt) {
      params.args.where.deletedAt = null;
    }
  }
  
  return next(params);
});
```

**Restore Functionality:**
```typescript
// lib/db/restore.ts
export async function restoreRecord(
  model: string,
  id: string
) {
  return await prisma[model].update({
    where: { id },
    data: { deletedAt: null },
  });
}
```

### Read Replicas Configuration

**Prisma Schema:**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // Read replica for analytics
  directUrl = env("DATABASE_DIRECT_URL")
}

datasource analytics {
  provider = "postgresql"
  url      = env("DATABASE_READ_REPLICA_URL")
}
```

**Query Routing:**
```typescript
// lib/prisma-analytics.ts
import { PrismaClient } from "@prisma/client";

const analyticsClient = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_READ_REPLICA_URL,
    },
  },
});

export async function getAnalyticsData() {
  // Automatically uses read replica
  return await analyticsClient.order.findMany({
    where: { /* analytics queries */ },
  });
}
```

### Composite Indexes

**Schema Indexes:**
```prisma
model Order {
  id           String      @id @default(cuid())
  orderNumber  String      @unique
  status       OrderStatus
  restaurantId String
  tableId      String?
  userId       String?
  createdAt    DateTime
  
  // Composite indexes for common queries
  @@index([restaurantId, status, createdAt])
  @@index([tableId, status])
  @@index([userId, createdAt])
}

model MenuItem {
  id           String   @id @default(cuid())
  restaurantId String
  category     String
  available    Boolean
  price        Float
  
  @@index([restaurantId, category, available])
  @@index([restaurantId, price])
}
```

### Connection Pooling

**Prisma Configuration:**
```typescript
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    // Connection pool configuration
    __internal: {
      engine: {
        connectTimeout: 60000,
        queryTimeout: 60000,
      },
    },
  });

// Connection pool size configuration in DATABASE_URL
// DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=20"
```

---

## Core Architecture Patterns

### Domain-Driven Design

**Module Structure:**
```
modules/
├── customer/
│   ├── domain/
│   │   ├── entities/
│   │   ├── value-objects/
│   │   └── services/
│   ├── application/
│   │   └── use-cases/
│   └── infrastructure/
│       └── repositories/
├── staff/
│   └── ...
├── kitchen/
│   └── ...
└── shared/
    └── ...
```

**Example Domain Entity:**
```typescript
// modules/customer/domain/entities/order.ts
export class Order {
  constructor(
    public readonly id: string,
    public readonly orderNumber: string,
    public status: OrderStatus,
    public readonly items: OrderItem[],
    public readonly totalAmount: number
  ) {}
  
  confirm(): void {
    if (this.status !== OrderStatus.PENDING) {
      throw new Error("Only pending orders can be confirmed");
    }
    this.status = OrderStatus.CONFIRMED;
  }
  
  calculateTotal(): number {
    return this.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }
}
```

### Event Bus System

**Event Bus Implementation:**
```typescript
// core/events/event-bus.ts
type EventHandler<T = any> = (event: T) => Promise<void> | void;

class EventBus {
  private handlers = new Map<string, EventHandler[]>();
  
  subscribe<T>(eventType: string, handler: EventHandler<T>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }
  
  async publish<T>(eventType: string, event: T): Promise<void> {
    const handlers = this.handlers.get(eventType) || [];
    await Promise.all(handlers.map(handler => handler(event)));
  }
}

export const eventBus = new EventBus();
```

**Event Definitions:**
```typescript
// core/events/order-events.ts
export interface OrderCreatedEvent {
  type: "order.created";
  orderId: string;
  restaurantId: string;
  tableId?: string;
  timestamp: Date;
}

export interface OrderStatusChangedEvent {
  type: "order.status.changed";
  orderId: string;
  oldStatus: OrderStatus;
  newStatus: OrderStatus;
  timestamp: Date;
}
```

**Usage:**
```typescript
// In order creation
await prisma.order.create({ ... });
await eventBus.publish("order.created", {
  type: "order.created",
  orderId: order.id,
  restaurantId: order.restaurantId,
  timestamp: new Date(),
});

// Subscribe to events
eventBus.subscribe<OrderCreatedEvent>("order.created", async (event) => {
  // Send notification
  // Update analytics
  // Trigger kitchen display
});
```

### Server Actions

**Example Server Action:**
```typescript
// app/actions/orders.ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createOrderSchema = z.object({
  items: z.array(z.object({
    menuItemId: z.string(),
    quantity: z.number().positive(),
    specialInstructions: z.string().optional(),
  })),
  tableId: z.string().optional(),
  restaurantId: z.string(),
});

export async function createOrder(input: z.infer<typeof createOrderSchema>) {
  // Validation
  const validated = createOrderSchema.parse(input);
  
  // Business logic
  const order = await prisma.order.create({
    data: {
      // ... order creation
    },
  });
  
  // Revalidate cache
  revalidatePath(`/order/${order.id}`);
  
  return order;
}
```

**Client Usage:**
```typescript
// components/orders/order-form.tsx
"use client";

import { createOrder } from "@/app/actions/orders";

export function OrderForm() {
  const handleSubmit = async (data: FormData) => {
    const result = await createOrder({
      items: [...],
      restaurantId: "...",
    });
  };
}
```

### Input Validation with Zod

**Validation Schemas:**
```typescript
// lib/validations/menu.ts
import { z } from "zod";

export const menuItemSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  price: z.number().positive(),
  category: z.string().min(1),
  dietaryType: z.enum(["VEG", "NON_VEG", "VEGAN", "OTHER"]),
  available: z.boolean().default(true),
  restaurantId: z.string().cuid(),
});

export type MenuItemInput = z.infer<typeof menuItemSchema>;
```

**API Route Validation:**
```typescript
// app/api/menu/items/route.ts
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = menuItemSchema.parse(body);
    
    // Use validated data
    const menuItem = await prisma.menuItem.create({
      data: validated,
    });
    
    return NextResponse.json(menuItem);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }
    throw error;
  }
}
```

---

## Internationalization

### next-intl Setup

**Configuration:**
```typescript
// i18n/config.ts
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

export const locales = ["en", "es", "fr", "de", "hi"] as const;
export type Locale = (typeof locales)[number];

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as Locale)) {
    notFound();
  }
  
  return {
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

**Middleware:**
```typescript
// middleware.ts
import createMiddleware from "next-intl/middleware";
import { locales } from "./i18n/config";

export default createMiddleware({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});

export const config = {
  matcher: ["/", "/(en|es|fr|de|hi)/:path*"],
};
```

**Translation Files:**
```json
// messages/en.json
{
  "menu": {
    "title": "Menu",
    "addToCart": "Add to Cart",
    "price": "Price"
  },
  "order": {
    "status": {
      "pending": "Pending",
      "confirmed": "Confirmed",
      "preparing": "Preparing"
    }
  }
}
```

**RTL Support:**
```typescript
// app/[locale]/layout.tsx
export default function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const isRTL = ["ar", "he"].includes(locale);
  
  return (
    <html lang={locale} dir={isRTL ? "rtl" : "ltr"}>
      <body className={isRTL ? "rtl" : ""}>
        {children}
      </body>
    </html>
  );
}
```

---

## Testing Infrastructure

### Vitest Configuration

**vitest.config.ts:**
```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "tests/",
        "**/*.config.*",
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
```

**Test Example:**
```typescript
// tests/components/menu-item-card.test.tsx
import { render, screen } from "@testing-library/react";
import { MenuItemCard } from "@/components/menu/menu-item-card";

describe("MenuItemCard", () => {
  it("displays menu item information", () => {
    const menuItem = {
      id: "1",
      name: "Pizza",
      price: 12.99,
      available: true,
    };
    
    render(<MenuItemCard item={menuItem} />);
    
    expect(screen.getByText("Pizza")).toBeInTheDocument();
    expect(screen.getByText("$12.99")).toBeInTheDocument();
  });
});
```

### Playwright E2E Tests

**playwright.config.ts:**
```typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

**E2E Test Example:**
```typescript
// e2e/order-flow.spec.ts
import { test, expect } from "@playwright/test";

test("complete order flow", async ({ page }) => {
  await page.goto("/table/1");
  
  // Add item to cart
  await page.click('[data-testid="menu-item-1"]');
  await page.click("text=Add to Cart");
  
  // Checkout
  await page.click("text=Checkout");
  await page.fill('input[name="specialInstructions"]', "No onions");
  await page.click("text=Place Order");
  
  // Verify order created
  await expect(page).toHaveURL(/\/order\/[a-z0-9-]+/);
  await expect(page.locator("text=Order #")).toBeVisible();
});
```

---

## Security Implementation

### Security Headers Middleware

**Implementation:**
```typescript
// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function securityHeaders(request: NextRequest) {
  const response = NextResponse.next();
  
  // Content Security Policy
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );
  
  // Security headers
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  
  return response;
}
```

### Rate Limiting

**Implementation:**
```typescript
// lib/rate-limit.ts
import { LRUCache } from "lru-cache";

type Options = {
  uniqueTokenPerInterval?: number;
  interval?: number;
};

export function rateLimit(options?: Options) {
  const tokenCache = new LRUCache({
    max: options?.uniqueTokenPerInterval || 500,
    ttl: options?.interval || 60000,
  });
  
  return {
    check: (limit: number, token: string) =>
      new Promise<void>((resolve, reject) => {
        const tokenCount = (tokenCache.get(token) as number[]) || [0];
        
        if (tokenCount[0] === 0) {
          tokenCache.set(token, tokenCount);
        }
        
        tokenCount[0] += 1;
        
        const currentUsage = tokenCount[0];
        const isRateLimited = currentUsage >= limit;
        
        if (isRateLimited) {
          reject(new Error("Rate limit exceeded"));
        } else {
          resolve();
        }
      }),
  };
}

// Usage in API route
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  
  try {
    await limiter.check(10, ip); // 10 requests per minute
  } catch {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429 }
    );
  }
  
  // ... rest of handler
}
```

---

## Menu & QR System

### Dynamic Menu Loading

**QR Code Service:**
```typescript
// core/services/qr.service.ts
import QRCode from "qrcode";

export function generateTableURL(
  tableNumber: number,
  restaurantId: string,
  baseUrl: string
): string {
  return `${baseUrl}/table/${tableNumber}?restaurant=${restaurantId}`;
}

export async function generateQRCode(
  tableNumber: number,
  restaurantId: string
): Promise<string> {
  const url = generateTableURL(
    tableNumber,
    restaurantId,
    process.env.NEXTAUTH_URL!
  );
  
  return await QRCode.toDataURL(url, {
    width: 300,
    margin: 2,
  });
}
```

**Table Page Implementation:**
```typescript
// app/table/[tableNumber]/page.tsx
export default async function TablePage({
  params,
  searchParams,
}: {
  params: { tableNumber: string };
  searchParams: { restaurant?: string };
}) {
  const table = await prisma.table.findFirst({
    where: {
      number: parseInt(params.tableNumber),
      restaurantId: searchParams.restaurant,
    },
    include: {
      restaurant: true,
    },
  });
  
  if (!table) {
    notFound();
  }
  
  return (
    <CustomerMenuView
      tableId={table.id}
      tableNumber={table.number}
      restaurant={table.restaurant}
    />
  );
}
```

### Real-Time Menu Updates

**WebSocket Events:**
```typescript
// lib/socket/menu-events.ts
export interface MenuUpdateEvent {
  type: "menu.update";
  restaurantId: string;
  changes: {
    added?: MenuItem[];
    updated?: MenuItem[];
    removed?: string[];
    priceChanged?: { itemId: string; newPrice: number }[];
  };
}

// Server-side emission
io.to(`restaurant:${restaurantId}`).emit("menu.update", {
  type: "menu.update",
  restaurantId,
  changes: { updated: [menuItem] },
});

// Client-side subscription
useEffect(() => {
  socket.on("menu.update", (event: MenuUpdateEvent) => {
    if (event.restaurantId === restaurantId) {
      queryClient.invalidateQueries(["menu-items", restaurantId]);
    }
  });
  
  return () => {
    socket.off("menu.update");
  };
}, [restaurantId]);
```

### Offline Caching

**Service Worker:**
```typescript
// public/sw.js
const CACHE_NAME = "smart-dining-v1";
const urlsToCache = [
  "/",
  "/table/[tableNumber]",
  "/api/menu/items",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

**IndexedDB Storage:**
```typescript
// lib/storage/indexeddb.ts
import { openDB, DBSchema } from "idb";

interface MenuDB extends DBSchema {
  menuItems: {
    key: string;
    value: MenuItem;
    indexes: { restaurantId: string };
  };
}

export const db = await openDB<MenuDB>("smart-dining-db", 1, {
  upgrade(db) {
    const menuStore = db.createObjectStore("menuItems", {
      keyPath: "id",
    });
    menuStore.createIndex("restaurantId", "restaurantId");
  },
});

export async function cacheMenuItems(
  restaurantId: string,
  items: MenuItem[]
) {
  const tx = db.transaction("menuItems", "readwrite");
  await Promise.all(
    items.map((item) => tx.store.put({ ...item, restaurantId }))
  );
  await tx.done;
}

export async function getCachedMenuItems(
  restaurantId: string
): Promise<MenuItem[]> {
  const index = db.transaction("menuItems").store.index("restaurantId");
  return await index.getAll(restaurantId);
}
```

---

## Customer Interface

### Mobile Optimization

**Responsive Design:**
```typescript
// components/customer/customer-menu-view.tsx
export function CustomerMenuView({ ... }) {
  return (
    <div className="min-h-screen bg-sand">
      {/* Mobile-first header */}
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 md:py-6">
            {/* Responsive layout */}
          </div>
        </div>
      </header>
      
      {/* Adaptive grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Menu - full width on mobile, 70% on desktop */}
        <div className="min-w-0">
          <MenuList restaurantId={restaurant.id} />
        </div>
        
        {/* Cart - bottom sheet on mobile, sidebar on desktop */}
        <div className="hidden lg:block lg:sticky lg:top-24">
          <Cart />
        </div>
      </div>
      
      {/* Mobile bottom sheet */}
      {showCart && (
        <MobileCartSheet onClose={() => setShowCart(false)} />
      )}
    </div>
  );
}
```

### Order Tracking with ETA

**ETA Calculation:**
```typescript
// lib/analytics/eta-calculation.ts
export async function calculateETA(
  orderId: string,
  restaurantId: string
): Promise<number> {
  // Get historical average preparation time
  const avgPrepTime = await prisma.order.aggregate({
    where: {
      restaurantId,
      status: "COMPLETED",
      createdAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      },
    },
    _avg: {
      // Calculate from status changes
    },
  });
  
  // Get current kitchen load
  const activeOrders = await prisma.order.count({
    where: {
      restaurantId,
      status: { in: ["CONFIRMED", "PREPARING"] },
    },
  });
  
  // Adjust based on load
  const loadFactor = Math.min(activeOrders / 10, 2); // Max 2x delay
  const baseTime = avgPrepTime._avg.preparationTime || 20; // Default 20 min
  
  return Math.round(baseTime * (1 + loadFactor * 0.3));
}
```

**Real-Time Tracking:**
```typescript
// components/orders/order-tracking.tsx
export function OrderTracking({ order: initialOrder }) {
  const { socket, isConnected } = useSocket(order.id);
  const [eta, setEta] = useState<number | null>(null);
  
  useEffect(() => {
    calculateETA(order.id, order.restaurantId).then(setEta);
  }, [order.id, order.status]);
  
  useEffect(() => {
    if (!socket) return;
    
    socket.on("order-status-updated", (data) => {
      if (data.orderId === order.id) {
        // Recalculate ETA on status change
        calculateETA(order.id, order.restaurantId).then(setEta);
      }
    });
  }, [socket, order.id]);
  
  return (
    <div>
      {/* Status indicators */}
      {eta && (
        <div className="eta-display">
          Estimated time: {eta} minutes
        </div>
      )}
    </div>
  );
}
```

### Table Status Visualization

**Real-Time Table Status:**
```typescript
// components/staff/table-grid.tsx
export function TableGrid({ restaurantId }: { restaurantId: string }) {
  const { data: tables } = useQuery({
    queryKey: ["tables", restaurantId],
    queryFn: () => fetchTables({ restaurantId }),
    refetchInterval: 5000, // Poll every 5 seconds
  });
  
  const { socket } = useSocket("tables");
  
  useEffect(() => {
    if (!socket) return;
    
    socket.on("table-status-updated", (data) => {
      queryClient.setQueryData(
        ["tables", restaurantId],
        (old: Table[]) => {
          return old.map((table) =>
            table.id === data.tableId
              ? { ...table, status: data.status }
              : table
          );
        }
      );
    });
  }, [socket, restaurantId]);
  
  return (
    <div className="grid grid-cols-4 gap-4">
      {tables?.map((table) => (
        <TableCard
          key={table.id}
          table={table}
          statusColor={getStatusColor(table.status)}
        />
      ))}
    </div>
  );
}
```

### Feedback Collection

**Feedback Schema:**
```prisma
model Feedback {
  id              String   @id @default(cuid())
  orderId         String
  order           Order    @relation(fields: [orderId], references: [id])
  rating          Int      // 1-5 stars
  foodQuality     Int?
  service         Int?
  ambiance        Int?
  value           Int?
  comment         String?
  photos          String[] // URLs
  anonymous       Boolean  @default(false)
  userId          String?
  createdAt       DateTime @default(now())
  
  @@unique([orderId])
}
```

**Feedback Component:**
```typescript
// components/customer/feedback-form.tsx
export function FeedbackForm({ orderId }: { orderId: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  
  const submitFeedback = useMutation({
    mutationFn: async (data: FeedbackInput) => {
      return await fetch("/api/feedback", {
        method: "POST",
        body: JSON.stringify({ orderId, ...data }),
      });
    },
  });
  
  return (
    <form onSubmit={handleSubmit}>
      <StarRating value={rating} onChange={setRating} />
      <Textarea value={comment} onChange={setComment} />
      <Button type="submit">Submit Feedback</Button>
    </form>
  );
}
```

---

## API Specifications

### REST API Endpoints

**Base URL:** `https://api.smartdiningos.com/v1`

**Authentication:** Bearer Token (JWT)

**Order Endpoints:**
```
GET    /api/orders              - List orders
POST   /api/orders              - Create order
GET    /api/orders/:id          - Get order details
PUT    /api/orders/:id/status   - Update order status
POST   /api/orders/:id/cancel   - Cancel order
```

**Menu Endpoints:**
```
GET    /api/menu/items           - List menu items
POST   /api/menu/items           - Create menu item
GET    /api/menu/items/:id       - Get menu item
PUT    /api/menu/items/:id       - Update menu item
DELETE /api/menu/items/:id       - Delete menu item
GET    /api/menu/categories      - List categories
```

**Table Endpoints:**
```
GET    /api/tables               - List tables
POST   /api/tables               - Create table
GET    /api/tables/:id           - Get table
PUT    /api/tables/:id           - Update table
DELETE /api/tables/:id           - Delete table
```

### WebSocket Events

**Connection:**
```typescript
const socket = io("https://api.smartdiningos.com", {
  path: "/api/socket",
  transports: ["websocket", "polling"],
});
```

**Events:**
```typescript
// Client → Server
socket.emit("join-order", orderId);
socket.emit("join-restaurant", restaurantId);

// Server → Client
socket.on("order-status-updated", (data) => {
  // { orderId, status, order }
});

socket.on("menu.update", (data) => {
  // { restaurantId, changes }
});

socket.on("table-status-updated", (data) => {
  // { tableId, status }
});
```

---

## Performance Optimizations

### Database Query Optimization

**Selective Field Loading:**
```typescript
// Only select needed fields
const orders = await prisma.order.findMany({
  select: {
    id: true,
    orderNumber: true,
    status: true,
    totalAmount: true,
    // Don't load unnecessary relations
  },
});
```

**Pagination:**
```typescript
const ITEMS_PER_PAGE = 20;

const menuItems = await prisma.menuItem.findMany({
  skip: (page - 1) * ITEMS_PER_PAGE,
  take: ITEMS_PER_PAGE,
  orderBy: { createdAt: "desc" },
});
```

### Caching Strategy

**React Query Caching:**
```typescript
const { data } = useQuery({
  queryKey: ["menu-items", restaurantId],
  queryFn: () => fetchMenuItems({ restaurantId }),
  staleTime: 5 * 60 * 1000, // 5 minutes
  cacheTime: 10 * 60 * 1000, // 10 minutes
});
```

**Next.js Cache:**
```typescript
// app/menu/page.tsx
export const revalidate = 60; // Revalidate every 60 seconds

export default async function MenuPage() {
  const menuItems = await prisma.menuItem.findMany();
  // Cached for 60 seconds
  return <MenuList items={menuItems} />;
}
```

---

## Deployment Architecture

### Production Environment

**Infrastructure:**
- **Application:** Vercel/Next.js (Serverless Functions)
- **Database:** PostgreSQL (Managed - AWS RDS/Heroku)
- **Read Replicas:** PostgreSQL Read Replicas
- **CDN:** Vercel Edge Network
- **WebSocket:** Socket.io with Redis Adapter

**Environment Variables:**
```bash
DATABASE_URL=postgresql://...
DATABASE_READ_REPLICA_URL=postgresql://...
NEXTAUTH_URL=https://smartdiningos.com
NEXTAUTH_SECRET=...
REDIS_URL=redis://...
SOCKET_URL=wss://api.smartdiningos.com
```

**Scaling:**
- Horizontal scaling via serverless functions
- Database connection pooling (max 20 connections)
- Redis for WebSocket session management
- CDN for static assets

---

## Conclusion

This technical specification document provides comprehensive implementation details for all features in SmartDiningOS. For additional information, refer to:

- [CHANGELOG.md](./CHANGELOG.md) - Feature changelog
- [RELEASE_NOTES.md](./RELEASE_NOTES.md) - Release notes
- [README.md](./README.md) - Project overview
- [API Documentation](./docs/api.md) - API reference

---

**Last Updated:** 2024
**Version:** 2.0.0

