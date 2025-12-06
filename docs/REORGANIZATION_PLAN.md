# Project Reorganization Plan

## 📋 Overview

This document outlines the reorganization of SmartDiningOS to create a cleaner, more maintainable structure.

## 🎯 Goals

1. **Clean Root Directory** - Move all documentation to `/docs`
2. **Organized Services** - Consolidate and organize services logically
3. **Consistent Naming** - Use consistent naming conventions
4. **Clear Structure** - Make it easy to find files

## 📁 New Structure

### Root Directory
```
SmartDiningOS/
├── README.md                    # Main project README
├── CONTRIBUTING.md             # Contribution guidelines
├── CHANGELOG.md                # Version changelog
├── RELEASE_NOTES.md            # Release notes
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── next.config.js              # Next.js config
├── tailwind.config.ts          # Tailwind config
├── postcss.config.js           # PostCSS config
├── middleware.ts               # Next.js middleware
├── env.example                 # Environment template
└── .gitignore                  # Git ignore rules
```

### Documentation (`/docs`)
```
docs/
├── guides/                     # How-to guides
├── api/                        # API documentation
├── database/                   # Database docs
├── features/                   # Feature documentation
├── fixes/                      # Bug fix documentation
├── phases/                     # Phase planning docs
├── setup/                      # Setup guides
└── [other docs]                # General documentation
```

### Services Organization
```
lib/services/                   # Business logic services
├── analytics/                  # Analytics services
├── inventory/                  # Inventory services
├── payment/                    # Payment services
└── [other business services]

core/services/                  # Core infrastructure services
├── auth/                       # Authentication services
├── encryption/                 # Encryption services
├── notifications/              # Notification services
└── [other core services]
```

## 🔄 Migration Steps

1. ✅ Move documentation files to `/docs` subdirectories
2. ⏳ Consolidate duplicate services
3. ⏳ Organize scripts
4. ⏳ Update import paths
5. ⏳ Clean up unused directories

## 📝 File Naming Conventions

### Services
- Use `.service.ts` suffix for service files
- Group related services in subdirectories
- Example: `lib/services/payment/payment.service.ts`

### Components
- Use kebab-case for file names
- Group by feature domain
- Example: `components/menu/menu-item-card.tsx`

### API Routes
- Follow Next.js App Router conventions
- Use RESTful naming
- Example: `app/api/menu/items/[id]/route.ts`

## 🚀 Benefits

1. **Easier Navigation** - Clear structure makes files easy to find
2. **Better Organization** - Related files grouped together
3. **Maintainability** - Easier to maintain and update
4. **Scalability** - Structure supports growth
5. **Professional** - Clean, organized codebase

