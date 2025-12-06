# Project Structure

This document describes the organized structure of SmartDiningOS.

## 📁 Directory Structure

```
SmartDiningOS/
├── app/                          # Next.js App Router
│   ├── (admin)/                 # Admin route group
│   ├── (customer)/              # Customer route group
│   ├── (kitchen)/               # Kitchen route group
│   ├── (staff)/                 # Staff route group
│   ├── api/                     # API routes
│   ├── auth/                    # Authentication pages
│   ├── dashboard/               # Dashboard pages
│   ├── discover/                # Restaurant discovery
│   ├── order/                   # Order pages
│   ├── orders/                  # Orders pages
│   ├── settings/                # Settings pages
│   ├── table/                   # Table pages
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
│
├── components/                  # React components
│   ├── admin/                   # Admin-specific components
│   ├── analytics/               # Analytics components
│   ├── auth/                    # Authentication components
│   ├── cart/                    # Cart components
│   ├── checkout/                # Checkout components
│   ├── customer/                # Customer components
│   ├── dashboard/               # Dashboard components
│   ├── inventory/               # Inventory components
│   ├── kitchen/                 # Kitchen components
│   ├── menu/                    # Menu components
│   ├── navigation/              # Navigation components
│   ├── offline/                # Offline components
│   ├── orders/                  # Order components
│   ├── payment/                 # Payment components
│   ├── promo/                   # Promotion components
│   ├── qr/                      # QR code components
│   ├── restaurants/             # Restaurant components
│   ├── settings/                # Settings components
│   ├── staff/                   # Staff components
│   ├── tables/                  # Table components
│   ├── ui/                      # Base UI components
│   └── providers.tsx            # App providers
│
├── core/                        # Core application logic
│   ├── auth/                    # Authentication core
│   └── services/                 # Core services
│
├── docs/                        # Documentation
│   ├── guides/                  # How-to guides
│   ├── api/                     # API documentation
│   ├── database/                # Database documentation
│   ├── features/                # Feature documentation
│   ├── fixes/                   # Fix documentation
│   ├── phases/                  # Phase documentation
│   └── setup/                   # Setup guides
│
├── hooks/                       # Custom React hooks
│   ├── use-cart-socket.ts
│   ├── use-kitchen-socket.ts
│   ├── use-menu-socket.ts
│   ├── use-socket.ts
│   └── use-staff-socket.ts
│
├── lib/                         # Shared libraries
│   ├── api/                     # API client functions
│   ├── haptics/                 # Haptic feedback
│   ├── offline/                 # Offline utilities
│   ├── services/                # Business logic services
│   ├── socket/                  # Socket.io utilities
│   ├── utils/                   # Utility functions
│   ├── validations/             # Validation schemas
│   ├── prisma.ts                # Prisma client
│   └── utils.ts                 # Common utilities
│
├── modules/                     # Feature modules (legacy)
│   ├── admin/
│   ├── customer/
│   ├── kitchen/
│   ├── shared/
│   └── staff/
│
├── prisma/                      # Prisma ORM
│   ├── migrations/              # Database migrations
│   ├── schema.prisma            # Database schema
│   └── seed.ts                  # Database seed script
│
├── public/                      # Static assets
│   ├── uploads/                 # Uploaded files
│   ├── browserconfig.xml
│   ├── favicon.ico
│   ├── manifest.json
│   └── offline-sw.js
│
├── scripts/                     # Utility scripts
│   ├── setup.ps1                # Windows setup
│   ├── setup.sh                 # Unix setup
│   ├── test-auth.ts             # Auth testing
│   ├── test-resend.ts           # Email testing
│   ├── test-textbee.ts          # SMS testing
│   └── test-twilio-whatsapp.ts  # WhatsApp testing
│
├── stores/                      # State management
│   └── cart-store.ts            # Cart Zustand store
│
├── types/                       # TypeScript types
│   └── index.ts                 # Type definitions
│
├── .gitignore                   # Git ignore rules
├── env.example                  # Environment variables example
├── middleware.ts                # Next.js middleware
├── next.config.js               # Next.js configuration
├── package.json                 # Dependencies
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # Project README
```

## 📂 Directory Descriptions

### `/app`
Next.js App Router directory containing all routes and pages.

### `/components`
React components organized by feature/domain.

### `/core`
Core application logic that doesn't depend on UI.

### `/docs`
All project documentation organized by category.

### `/hooks`
Custom React hooks for reusable logic.

### `/lib`
Shared libraries and utilities used across the application.

### `/modules`
Feature modules (legacy structure, being phased out).

### `/prisma`
Database schema and migrations.

### `/public`
Static assets served directly.

### `/scripts`
Utility scripts for development and testing.

### `/stores`
State management stores (Zustand).

### `/types`
TypeScript type definitions.

## 🔄 Migration Notes

- Components are organized by feature domain
- Services are consolidated in `/lib/services`
- Documentation is organized in `/docs` with subdirectories
- Scripts are centralized in `/scripts`

