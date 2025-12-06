# Infrastructure Documentation

## Project Overview

**SmartDiningOS** is a modern restaurant management system built with Next.js 14, TypeScript, and Tailwind CSS.

---

## 🚀 Technology Stack

### Core Framework
- **Next.js 14.2.0** - React framework with App Router
- **React 18.2.0** - UI library
- **TypeScript 5.5.0** - Type-safe JavaScript

### Styling
- **Tailwind CSS 3.4.0** - Utility-first CSS framework
- **tailwindcss-animate** - Animation utilities
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing

### Database & ORM
- **Prisma 6.16.3** - Next-generation ORM
- **PostgreSQL** - Relational database

### State Management
- **Zustand 4.5.0** - Lightweight state management
- **TanStack Query 5.84.1** - Server state management

### Authentication
- **NextAuth.js 4.24.11** - Authentication library

### Form Handling
- **React Hook Form 7.52.0** - Form state management
- **Zod 4.1.5** - Schema validation
- **@hookform/resolvers** - Form validation resolvers

### UI Components
- **shadcn/ui** - Re-usable component library
- **Lucide React** - Icon library
- **Framer Motion** - Animation library
- **Sonner** - Toast notifications

### Additional Libraries
- **date-fns 3.6.0** - Date formatting
- **Socket.io 4.8.1** - Real-time communication (optional)
- **QRCode** - QR code generation
- **Razorpay** - Payment gateway integration

---

## 📁 Project Structure

```
SmartDiningOS/
├── app/                    # Next.js App Router
│   ├── (admin)/           # Admin route group
│   │   ├── menu/         # Menu management
│   │   ├── orders/       # Order management
│   │   ├── restaurants/  # Restaurant management
│   │   └── tables/       # Table management
│   ├── api/              # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   ├── menu/        # Menu API
│   │   ├── orders/      # Order API
│   │   ├── restaurants/ # Restaurant API
│   │   ├── tables/      # Table API
│   │   └── upload/      # File upload API
│   ├── auth/            # Authentication pages
│   ├── dashboard/       # Dashboard page
│   ├── order/           # Order tracking (public)
│   ├── table/           # Customer menu view (public)
│   ├── globals.css      # Global styles
│   └── layout.tsx       # Root layout
├── components/          # React components
│   ├── cart/           # Shopping cart
│   ├── customer/       # Customer-facing components
│   ├── menu/           # Menu components
│   ├── orders/         # Order components
│   ├── qr/             # QR code components
│   ├── restaurants/    # Restaurant components
│   ├── tables/         # Table components
│   └── ui/             # Reusable UI components
├── core/               # Core business logic
│   ├── auth/          # Authentication configuration
│   └── services/     # Business services
├── hooks/             # Custom React hooks
├── lib/               # Utility libraries
│   ├── api/          # API client functions
│   ├── utils/        # Utility functions
│   └── prisma.ts     # Prisma client
├── modules/           # Feature modules (future)
├── prisma/           # Database schema and migrations
│   ├── migrations/  # Database migrations
│   ├── schema.prisma # Prisma schema
│   └── seed.ts       # Database seeding
├── public/           # Static assets
│   └── uploads/      # User-uploaded images
├── stores/           # Zustand stores
├── types/            # TypeScript type definitions
└── scripts/          # Utility scripts
```

---

## ⚙️ Configuration Files

### TypeScript (`tsconfig.json`)
- **Target**: ES2020
- **Strict mode**: Enabled
- **Path aliases**: `@/*` → `./*`
- **Module resolution**: Bundler (Next.js)

### Next.js (`next.config.js`)
- **Image optimization**: Configured for localhost and Cloudinary
- **Server Actions**: 2MB body size limit
- **Security headers**: CSP, X-Content-Type-Options
- **Development CSP**: Allows `unsafe-eval` for Fast Refresh

### Tailwind CSS (`tailwind.config.ts`)
- **Dark mode**: Class-based
- **Content paths**: All component directories
- **Theme**: Extended with shadcn/ui color system
- **Plugins**: tailwindcss-animate

### ESLint (`.eslintrc.json`)
- **Base config**: Next.js recommended
- **Parser**: TypeScript ESLint
- **Rules**: Next.js + TypeScript best practices

### Prettier (`.prettierrc`)
- **Plugin**: Tailwind CSS class sorting
- **Formatting**: Consistent code style

### PostCSS (`postcss.config.js`)
- **Plugins**: Tailwind CSS, Autoprefixer

---

## 🛠️ Development Scripts

### Core Commands
```bash
npm run dev          # Start development server
npm run dev:network  # Start dev server on network (0.0.0.0)
npm run build        # Build for production
npm run start        # Start production server
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

### Database
```bash
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
npm run seed         # Seed database
```

### Testing
```bash
npm run test         # Run Jest tests
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run Playwright E2E tests
```

### Utilities
```bash
npm run clean        # Clean Next.js build cache
```

---

## 🔧 Development Tools

### Code Formatting
- **Prettier 3.3.0** - Code formatter
- **prettier-plugin-tailwindcss** - Tailwind class sorting

### Linting
- **ESLint 8.57.0** - Code linting
- **eslint-config-next** - Next.js ESLint config
- **@typescript-eslint/parser** - TypeScript parser
- **@typescript-eslint/eslint-plugin** - TypeScript rules

### Type Checking
- **TypeScript 5.5.0** - Static type checking
- **Strict mode**: Enabled for type safety

### Testing
- **Jest 29.7.0** - Unit testing
- **@testing-library/react** - React testing utilities
- **@testing-library/jest-dom** - DOM matchers
- **Playwright** - E2E testing

---

## 📦 Package Management

### Dependencies
- **Total**: 26 production dependencies
- **Key**: Next.js, React, Prisma, TanStack Query, Zustand

### Dev Dependencies
- **Total**: 16 development dependencies
- **Key**: TypeScript, ESLint, Prettier, Tailwind CSS, Testing libraries

### Post-install
- **Prisma generate**: Automatically runs after `npm install`

---

## 🔐 Environment Variables

See `env.example` for all required environment variables:

- **Database**: `DATABASE_URL`
- **NextAuth**: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`
- **JWT**: `JWT_SECRET`
- **Payment**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- **App**: `NEXT_PUBLIC_APP_URL`
- **WebSocket**: `NEXT_PUBLIC_ENABLE_WEBSOCKET`, `NEXT_PUBLIC_SOCKET_URL`

---

## 🗂️ Git Repository

### Remote Repository
- **URL**: `https://github.com/kirtigandhi11/SmartDiningOS.git`
- **Protocol**: HTTPS

### Git Ignore (`.gitignore`)
- Node modules
- Build outputs (`.next/`, `out/`, `build/`)
- Environment files (`.env*.local`, `.env`)
- IDE files (`.vscode/`, `.idea/`)
- OS files (`.DS_Store`, `Thumbs.db`)
- Prisma migrations
- Uploaded files (`/public/uploads/*`)

---

## 🎨 Styling System

### Design System
- **shadcn/ui** - Component library
- **CSS Variables** - Theme customization
- **Tailwind CSS** - Utility classes

### Color System
- Primary, Secondary, Destructive
- Muted, Accent, Popover
- Card, Background, Foreground
- All colors use HSL with CSS variables

### Responsive Design
- Mobile-first approach
- Breakpoints: `sm`, `md`, `lg`, `xl`
- Touch-friendly interfaces

---

## 📊 Database Schema

### Prisma Configuration
- **Provider**: PostgreSQL
- **Schema location**: `prisma/schema.prisma`
- **Migrations**: `prisma/migrations/`

### Key Models
- User, Restaurant, Table, MenuItem
- Order, OrderItem, Payment
- Category, IngredientItem

---

## 🔄 Build Process

1. **Type Checking**: TypeScript compilation
2. **Linting**: ESLint validation
3. **Building**: Next.js production build
4. **Optimization**: Code splitting, tree shaking
5. **Static Generation**: Pre-rendering where possible

---

## 📝 Code Standards

### TypeScript
- Strict mode enabled
- Explicit types preferred
- Path aliases for imports (`@/`)

### React
- Functional components
- Hooks for state management
- Server Components where possible

### File Naming
- Components: PascalCase (`MenuForm.tsx`)
- Utilities: camelCase (`date.ts`)
- API routes: lowercase (`route.ts`)

---

## 🚀 Deployment

### Build Output
- Static files: `out/` (if static export)
- Server files: `.next/`
- Production server: `npm start`

### Environment
- Development: `npm run dev`
- Production: `npm run build && npm start`

---

## 📚 Additional Resources

- **Quick Start**: See `QUICKSTART.md`
- **Testing Guide**: See `QUICK_TEST_GUIDE.md`
- **Troubleshooting**: See `TROUBLESHOOTING.md`
- **URLs & Routes**: See `URLS.md`

---

**Last Updated**: 2025-01-24
**Next.js Version**: 14.2.0
**Node.js**: 20.x (recommended)

