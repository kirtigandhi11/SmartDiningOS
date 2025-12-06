# 📚 SmartDiningOS - Features Documentation

## Overview

This document provides comprehensive documentation for all implemented features, components, and utilities in SmartDiningOS.

---

## 🔐 Authentication System

### NextAuth.js Configuration

**Location**: `core/auth/config.ts`

#### Features Implemented:
- ✅ **NextAuth.js configured** with TypeScript support
- ✅ **Credentials provider** for email/password authentication
- ✅ **JWT token handling** with role-based claims
- ✅ **Session management** with 30-day expiration
- ✅ **Secure cookie configuration** (httpOnly, sameSite, secure in production)
- ✅ **TypeScript type extensions** for User, Session, and JWT

#### Configuration Details:

```typescript
// Session Strategy: JWT
// Session Duration: 30 days
// Cookie Security: httpOnly, sameSite: "lax", secure in production
// Custom Sign-in Page: /auth/login
```

#### Authentication Flow:
1. User submits credentials via login form
2. Credentials validated against PostgreSQL database
3. Password verified using bcrypt
4. JWT token created with user role
5. Session established with secure cookies
6. User redirected to dashboard

#### Role-Based Access:
- **CUSTOMER**: Default role for regular users
- **STAFF**: Restaurant staff members
- **KITCHEN**: Kitchen staff
- **ADMIN**: System administrators

---

## 🛡️ Route Protection & Middleware

### Middleware Configuration

**Location**: `middleware.ts`

#### Features Implemented:
- ✅ **Route protection** using NextAuth middleware
- ✅ **Public route whitelist** (home, table pages, order tracking, auth)
- ✅ **Automatic redirect** for authenticated users accessing auth pages
- ✅ **Role-based access control foundation** (can be extended)

#### Public Routes (No Authentication Required):
- `/` - Home page
- `/table/[tableNumber]` - Customer menu view
- `/order/[id]` - Order tracking
- `/auth/*` - Authentication pages
- `/api/public/*` - Public API endpoints

#### Protected Routes (Authentication Required):
- `/dashboard` - User dashboard
- `/(admin)/*` - Admin routes
- All other routes except public ones

#### Middleware Matcher:
- Excludes: `api`, `_next/static`, `_next/image`, `favicon.ico`
- Applies to all other routes

---

## 📄 Login Page

**Location**: `app/auth/login/page.tsx`

#### Features Implemented:
- ✅ **Login form** with email and password fields
- ✅ **Form validation** using React Hook Form
- ✅ **Error handling** and user feedback
- ✅ **Redirect to dashboard** on successful login
- ✅ **Redirect prevention** if already authenticated

#### User Experience:
- Clean, responsive design
- Error messages for invalid credentials
- Loading states during authentication
- Automatic redirect after login

---

## 🏗️ Project Structure

### App Router Structure (Next.js 14)

```
app/
├── (admin)/              # Admin route group
│   ├── menu/            # Menu management
│   ├── orders/          # Order management
│   ├── restaurants/     # Restaurant management
│   └── tables/          # Table management
├── api/                 # API routes
│   ├── auth/           # Authentication endpoints
│   ├── menu/           # Menu API
│   ├── orders/         # Order API
│   ├── restaurants/    # Restaurant API
│   ├── tables/         # Table API
│   └── upload/         # File upload API
├── auth/               # Authentication pages
│   └── login/          # Login page
├── dashboard/          # Dashboard page
├── order/              # Order tracking (public)
├── table/              # Customer menu view (public)
└── layout.tsx          # Root layout
```

### Module Folders

#### Customer Module
- **Location**: `components/customer/`
- **Components**: Customer-facing UI components
- **Features**: Menu viewing, cart, ordering

#### Staff Module
- **Location**: `components/staff/` (planned)
- **Purpose**: Staff-specific interfaces

#### Kitchen Module
- **Location**: `components/kitchen/` (planned)
- **Purpose**: Kitchen display system (KDS)

#### Admin Module
- **Location**: `app/(admin)/`
- **Features**: Full admin management interface
- **Routes**: Menu, Orders, Restaurants, Tables

#### Shared Module
- **Location**: `components/ui/`
- **Purpose**: Reusable UI components

### Core Services Structure

**Location**: `core/`

```
core/
├── auth/               # Authentication configuration
│   └── config.ts       # NextAuth configuration
└── services/           # Business logic services (planned)
```

### Components Folder

**Location**: `components/`

```
components/
├── ui/                 # Base UI components (shadcn/ui)
├── customer/           # Customer-facing components
├── menu/               # Menu components
├── orders/             # Order components
├── restaurants/        # Restaurant components
├── tables/             # Table components
└── cart/               # Shopping cart components
```

### Hooks Folder

**Location**: `hooks/`

#### Implemented Hooks:
- ✅ **useSocket** - Socket.io connection hook for real-time updates

#### Hook Details:

**useSocket** (`hooks/use-socket.ts`):
- Manages Socket.io client connection
- Handles connection state (connected/disconnected)
- Joins order-specific rooms
- Listens for status updates
- Gracefully handles WebSocket server unavailability
- Configurable via environment variables

### Types Folder

**Location**: `types/`

#### Purpose:
- TypeScript type definitions
- Interface declarations
- Enum definitions
- Type extensions for NextAuth, Prisma, etc.

### Lib Folder

**Location**: `lib/`

```
lib/
├── api/               # API client functions
├── utils/             # Utility functions
│   └── cn.ts          # className merging utility
└── prisma.ts          # Prisma client singleton
```

---

## 🎨 Base UI Components

### Component Library: shadcn/ui

All components are built on top of shadcn/ui and are fully customizable.

### Button Component

**Location**: `components/ui/button.tsx`

#### Features:
- ✅ Multiple variants (default, destructive, outline, secondary, ghost, link)
- ✅ Multiple sizes (default, sm, lg, icon)
- ✅ Disabled states
- ✅ Loading states support
- ✅ Full TypeScript support

#### Usage:
```tsx
<Button variant="default" size="default">
  Click me
</Button>
```

### Card Components

**Location**: `components/ui/card.tsx`

#### Components:
- ✅ **Card** - Main container
- ✅ **CardHeader** - Header section
- ✅ **CardTitle** - Title component
- ✅ **CardDescription** - Description text
- ✅ **CardContent** - Main content area
- ✅ **CardFooter** - Footer section (if needed)

#### Usage:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

### Input Component

**Location**: `components/ui/input.tsx`

#### Features:
- ✅ Standard HTML input with styling
- ✅ TypeScript support
- ✅ Accessible (ARIA compliant)
- ✅ Works with React Hook Form

#### Usage:
```tsx
<Input type="email" placeholder="Email" />
```

### Label Component

**Location**: `components/ui/label.tsx`

#### Features:
- ✅ Accessible label component
- ✅ Works with form inputs
- ✅ Required field indicators support

#### Usage:
```tsx
<Label htmlFor="email">Email</Label>
<Input id="email" />
```

### Additional UI Components

- ✅ **Badge** - Status indicators, tags
- ✅ **Dialog** - Modal dialogs
- ✅ **Toast** - Notification system (via Sonner)

---

## 🔧 Core Utilities

### Prisma Client Singleton

**Location**: `lib/prisma.ts`

#### Features:
- ✅ **Singleton pattern** to prevent multiple Prisma instances
- ✅ **Development logging** (queries, errors, warnings)
- ✅ **Production optimization** (errors only)
- ✅ **Global instance** in development (prevents hot-reload issues)

#### Implementation:
```typescript
// Prevents multiple Prisma instances
// Logs queries in development
// Optimized for production
```

#### Usage:
```typescript
import { prisma } from "@/lib/prisma";

const users = await prisma.user.findMany();
```

### Utility Functions

#### className Merging (cn)

**Location**: `lib/utils.ts`

#### Purpose:
- Merges Tailwind CSS classes
- Handles conditional classes
- Resolves class conflicts
- Uses `clsx` and `tailwind-merge`

#### Usage:
```typescript
import { cn } from "@/lib/utils";

<div className={cn("base-class", condition && "conditional-class")} />
```

### Type Definitions

**Location**: `types/`

#### Extensions:
- NextAuth type extensions (User, Session, JWT)
- Prisma-generated types
- Custom application types
- API response types

---

## 🔌 Providers Component

### React Query Provider

**Location**: `components/providers.tsx`

#### Features:
- ✅ **TanStack Query (React Query)** setup
- ✅ **Query client** configuration with optimized defaults
- ✅ **Toast notifications** (Sonner) integration
- ✅ **Stale time configuration** (1 minute default)
- ✅ **Window focus refetch** disabled for better UX

#### Configuration:
- **Stale Time**: 60 seconds (1 minute)
- **Refetch on Window Focus**: Disabled
- **Toast System**: Integrated via Toaster component

#### Purpose:
- Manages server state
- Handles data fetching
- Provides caching
- Manages loading/error states
- Global toast notifications

#### Usage:
Wrapped in root layout (`app/layout.tsx`):
```tsx
<Providers>
  {children}
</Providers>
```

---

## 📊 Dashboard Page

**Location**: `app/dashboard/page.tsx`

#### Features Implemented:
- ✅ **Server-side session check** using `getServerSession`
- ✅ **Automatic redirect** to login if not authenticated
- ✅ **User information display** (name, email, role)
- ✅ **Role-based content** (foundation for future expansion)
- ✅ **Responsive design** with Card components

#### Current Features:
- Welcome message with user info
- Role display
- Quick actions section (placeholder)

#### Future Enhancements:
- Role-specific dashboards
- Statistics and analytics
- Quick action buttons
- Recent activity feed

---

## 🔄 Real-Time Features

### Socket.io Integration

**Location**: `hooks/use-socket.ts`

#### Features:
- ✅ **Socket.io client hook**
- ✅ **Connection state management**
- ✅ **Order room joining**
- ✅ **Status update listening**
- ✅ **Graceful fallback** when WebSocket server unavailable
- ✅ **Environment-based configuration**

#### Configuration:
- **Environment Variable**: `NEXT_PUBLIC_ENABLE_WEBSOCKET`
- **Socket URL**: `NEXT_PUBLIC_SOCKET_URL`
- **Default**: Disabled (falls back to polling)

#### Usage:
```typescript
const { socket, isConnected, status } = useSocket(orderId);
```

---

## 📦 Database Integration

### Prisma ORM

**Location**: `lib/prisma.ts`, `prisma/schema.prisma`

#### Features:
- ✅ **Type-safe database access**
- ✅ **PostgreSQL integration**
- ✅ **Schema management** via Prisma
- ✅ **Migrations** support
- ✅ **Query optimization**

#### Models:
- User, Customer, Staff, Admin
- Restaurant, Table, MenuItem
- Order, OrderItem, Payment
- Inventory, IngredientItem
- Session

---

## 🎯 Implementation Status

### ✅ Completed Features

#### Authentication & Security
- [x] NextAuth.js configuration
- [x] Credentials provider
- [x] JWT token handling
- [x] Role-based access control foundation
- [x] Login page
- [x] Middleware for route protection
- [x] Dashboard with session handling

#### Project Structure
- [x] App Router structure (Next.js 14)
- [x] Module folders (customer, staff, kitchen, admin, shared)
- [x] Core services folder structure
- [x] Components folder with UI components
- [x] Hooks, Types, and Lib folders

#### Base Components
- [x] Button component
- [x] Card components (all variants)
- [x] Input component
- [x] Label component
- [x] Providers component (React Query)

#### Core Utilities
- [x] Prisma client singleton
- [x] Utility functions (cn for className merging)
- [x] Type definitions
- [x] Socket.io hook (useSocket)

### 🚧 In Progress / Planned

- [ ] Enhanced role-based access control (per-route)
- [ ] Staff module components
- [ ] Kitchen module components
- [ ] Advanced dashboard features
- [ ] Additional UI components (Select, Textarea, etc.)
- [ ] Enhanced error handling
- [ ] Testing suite

---

## 🔗 Related Documentation

- **Infrastructure**: See `INFRASTRUCTURE.md`
- **Database Schema**: See `DATABASE_SCHEMA.md`
- **Deployment**: See `DEPLOYMENT_REQUIREMENTS.md`
- **Project Status**: See `PROJECT_STATUS.md`
- **URLs & Routes**: See `URLS.md`

---

## 📝 Notes

### Best Practices Implemented

1. **Type Safety**: Full TypeScript coverage
2. **Security**: Secure authentication, httpOnly cookies
3. **Performance**: Prisma singleton, optimized queries
4. **Developer Experience**: Clear structure, reusable components
5. **Scalability**: Modular architecture, role-based access

### Environment Variables Required

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# JWT
JWT_SECRET="your-jwt-secret"

# WebSocket (Optional)
NEXT_PUBLIC_ENABLE_WEBSOCKET="false"
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"
```

---

**Last Updated**: 2025-01-24  
**Version**: 1.0.0  
**Next.js**: 14.2.0

