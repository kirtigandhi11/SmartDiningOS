# SmartDiningOS Structure Guide

## 📁 Complete Directory Structure

```
SmartDiningOS/
│
├── 📄 Root Files
│   ├── README.md                    # Main project documentation
│   ├── CONTRIBUTING.md             # Contribution guidelines
│   ├── CHANGELOG.md                # Version history
│   ├── RELEASE_NOTES.md            # Release notes
│   ├── package.json                # Dependencies & scripts
│   ├── tsconfig.json               # TypeScript configuration
│   ├── next.config.js              # Next.js configuration
│   ├── tailwind.config.ts          # Tailwind CSS configuration
│   ├── postcss.config.js           # PostCSS configuration
│   ├── middleware.ts              # Next.js middleware
│   ├── env.example                # Environment variables template
│   └── .gitignore                  # Git ignore rules
│
├── 📱 app/                         # Next.js App Router
│   ├── (admin)/                   # Admin route group
│   │   ├── analytics/
│   │   ├── dashboard/
│   │   ├── inventory/
│   │   ├── menu/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── restaurants/
│   │   ├── settings/
│   │   ├── stations/
│   │   ├── tables/
│   │   └── layout.tsx
│   ├── (customer)/                # Customer route group
│   │   ├── settings/
│   │   └── layout.tsx
│   ├── (kitchen)/                 # Kitchen route group
│   │   ├── kitchen/
│   │   └── layout.tsx
│   ├── (staff)/                   # Staff route group
│   │   ├── staff/
│   │   └── layout.tsx
│   ├── api/                       # API Routes
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── cart/
│   │   ├── categories/
│   │   ├── customers/
│   │   ├── dashboard/
│   │   ├── health/
│   │   ├── inventory/
│   │   ├── kitchen/
│   │   ├── menu/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── promotions/
│   │   ├── qr/
│   │   ├── recommendations/
│   │   ├── restaurants/
│   │   ├── socket/
│   │   ├── staff/
│   │   ├── tables/
│   │   └── upload/
│   ├── auth/                      # Authentication pages
│   ├── dashboard/                 # Dashboard pages
│   ├── discover/                  # Restaurant discovery
│   ├── order/                     # Order pages
│   ├── orders/                    # Orders pages
│   ├── settings/                  # Settings pages
│   ├── table/                     # Table pages
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Home page
│
├── 🧩 components/                 # React Components
│   ├── admin/                     # Admin components
│   ├── analytics/                 # Analytics components
│   ├── auth/                      # Auth components
│   ├── cart/                      # Cart components
│   ├── checkout/                  # Checkout components
│   ├── customer/                  # Customer components
│   ├── dashboard/                 # Dashboard components
│   ├── inventory/                # Inventory components
│   ├── kitchen/                   # Kitchen components
│   ├── menu/                      # Menu components
│   ├── navigation/                # Navigation components
│   ├── offline/                   # Offline components
│   ├── orders/                    # Order components
│   ├── payment/                   # Payment components
│   ├── promo/                     # Promotion components
│   ├── qr/                        # QR code components
│   ├── restaurants/               # Restaurant components
│   ├── settings/                  # Settings components
│   ├── staff/                     # Staff components
│   ├── tables/                    # Table components
│   ├── ui/                        # Base UI components
│   └── providers.tsx              # App providers
│
├── 🔧 core/                       # Core Application Logic
│   ├── auth/                      # Authentication core
│   │   └── config.ts              # NextAuth configuration
│   └── services/                  # Core infrastructure services
│       ├── encryption.service.ts
│       ├── fcm.service.ts
│       ├── magic-link.service.ts
│       ├── occasion-detection.service.ts
│       ├── otp.service.ts
│       ├── promo-engine.service.ts
│       ├── qr.service.ts
│       ├── rate-limit.service.ts
│       ├── recommendations.service.ts
│       ├── refresh-token.service.ts
│       ├── session-fingerprint.service.ts
│       └── textbee.service.ts
│
├── 📚 docs/                       # Documentation
│   ├── guides/                    # How-to guides
│   ├── api/                       # API documentation
│   ├── database/                  # Database documentation
│   ├── features/                  # Feature documentation
│   ├── fixes/                     # Bug fix documentation
│   ├── phases/                    # Phase planning docs
│   ├── setup/                     # Setup guides
│   └── [other documentation]
│
├── 🪝 hooks/                      # Custom React Hooks
│   ├── use-cart-socket.ts
│   ├── use-kitchen-socket.ts
│   ├── use-menu-socket.ts
│   ├── use-socket.ts
│   └── use-staff-socket.ts
│
├── 📦 lib/                        # Shared Libraries
│   ├── api/                       # API client functions
│   │   ├── analytics.ts
│   │   ├── inventory.ts
│   │   ├── kitchen.ts
│   │   ├── menu.ts
│   │   ├── orders.ts
│   │   ├── payments.ts
│   │   ├── recommendations.ts
│   │   ├── restaurants.ts
│   │   ├── staff.ts
│   │   └── tables.ts
│   ├── haptics/                   # Haptic feedback
│   ├── offline/                   # Offline utilities
│   ├── services/                  # Business logic services
│   │   ├── analytics/
│   │   ├── inventory/
│   │   ├── payment/
│   │   ├── address-autocomplete.ts
│   │   ├── allergen-detection.ts
│   │   ├── cart-sync-client.ts
│   │   ├── cart-sync.ts
│   │   ├── chef-recommendations.ts
│   │   ├── device-fingerprint.ts
│   │   ├── menu-socket.ts
│   │   └── payment-detection.ts
│   ├── socket/                    # Socket.io utilities
│   ├── utils/                      # Utility functions
│   ├── validations/               # Validation schemas
│   ├── prisma.ts                   # Prisma client
│   └── utils.ts                    # Common utilities
│
├── 📦 modules/                    # Feature Modules (Legacy)
│   ├── admin/
│   ├── customer/
│   ├── kitchen/
│   ├── shared/
│   └── staff/
│
├── 🗄️ prisma/                     # Prisma ORM
│   ├── migrations/                # Database migrations
│   ├── schema.prisma              # Database schema
│   └── seed.ts                    # Database seed script
│
├── 📁 public/                     # Static Assets
│   ├── uploads/                   # Uploaded files
│   ├── browserconfig.xml
│   ├── favicon.ico
│   ├── manifest.json
│   └── offline-sw.js
│
├── 🔨 scripts/                    # Utility Scripts
│   ├── fixes/                     # Fix scripts
│   ├── setup/                     # Setup scripts
│   ├── test/                       # Test scripts
│   ├── setup.ps1
│   └── setup.sh
│
├── 💾 stores/                     # State Management
│   └── cart-store.ts              # Cart Zustand store
│
└── 📝 types/                      # TypeScript Types
    └── index.ts                   # Type definitions
```

## 🎯 Organization Principles

### 1. Feature-Based Components
Components are organized by feature/domain rather than by type.

### 2. Service Separation
- **`lib/services/`** - Business logic services (payment, inventory, analytics)
- **`core/services/`** - Core infrastructure services (auth, encryption, OTP)

### 3. Documentation Structure
- **`docs/guides/`** - How-to guides and tutorials
- **`docs/api/`** - API documentation
- **`docs/database/`** - Database-related docs
- **`docs/features/`** - Feature documentation
- **`docs/fixes/`** - Bug fix documentation
- **`docs/phases/`** - Phase planning documents
- **`docs/setup/`** - Setup and deployment guides

### 4. Script Organization
- **`scripts/fixes/`** - Fix and troubleshooting scripts
- **`scripts/setup/`** - Setup scripts
- **`scripts/test/`** - Test scripts

## 📋 Naming Conventions

### Files
- **Components**: `kebab-case.tsx` (e.g., `menu-item-card.tsx`)
- **Services**: `kebab-case.service.ts` (e.g., `payment.service.ts`)
- **Utilities**: `kebab-case.ts` (e.g., `browser-compat.ts`)
- **Types**: `PascalCase.ts` (e.g., `index.ts`)

### Directories
- **Lowercase** with hyphens (e.g., `mobile-bottom-bar/`)
- **Feature-based** naming (e.g., `payment/`, `inventory/`)

## 🔍 Finding Files

### Components
- UI Components: `components/ui/`
- Feature Components: `components/[feature]/`
- Navigation: `components/navigation/`

### Services
- Business Logic: `lib/services/`
- Core Services: `core/services/`

### API Routes
- Feature APIs: `app/api/[feature]/`
- Auth APIs: `app/api/auth/`

### Documentation
- Guides: `docs/guides/`
- API Docs: `docs/api/`
- Database: `docs/database/`

## 🚀 Benefits

1. **Clear Structure** - Easy to navigate and understand
2. **Scalable** - Can grow without becoming messy
3. **Maintainable** - Related files grouped together
4. **Professional** - Industry-standard organization
5. **Developer-Friendly** - New developers can find files quickly

