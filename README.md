# 🚀 SmartDiningOS

A comprehensive, enterprise-grade restaurant management system built with Next.js 14, TypeScript, and PostgreSQL.

## Features

- 🎯 **QR Code-Based Ordering**: Contactless menu access and instant ordering
- ⚡ **Real-Time Order Management**: Live tracking from order to delivery
- 👥 **Multi-Role Access**: Separate interfaces for customers, staff, kitchen, and administrators
- 💬 **WhatsApp Integration**: Automated customer communication and notifications
- 📊 **Advanced Analytics**: Revenue tracking, customer insights, and performance metrics
- 📦 **Inventory Management**: Multi-location tracking with real-time stock levels
- 🍳 **Kitchen Display System (KDS)**: Digital order management for kitchen staff
- 📱 **Mobile-First Design**: Optimized for smartphones and tablets
- 💳 **Payment Integration**: Secure payment processing with multiple gateways

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **State Management**: React Query, Zustand
- **Authentication**: NextAuth.js
- **Real-Time**: Socket.io
- **Payments**: Razorpay, Stripe
- **Communication**: WhatsApp (Baileys), Twilio

## Getting Started

### Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 13.0 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd SmartDiningOS
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   ├── (customer)/        # Customer-facing pages
│   ├── (staff)/           # Staff interface
│   ├── (admin)/           # Admin dashboard
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
│
├── components/            # Shared components
│   ├── ui/                # Base UI components
│   └── shared/            # Reusable components
│
├── modules/               # Feature modules
│   ├── customer/          # Customer module
│   ├── staff/             # Staff module
│   ├── kitchen/           # Kitchen module
│   ├── admin/             # Admin module
│   └── shared/            # Shared module
│
├── core/                  # Core functionality
│   ├── auth/              # Authentication
│   ├── database/          # Database utilities
│   ├── services/          # Core services
│   └── monitoring/        # Monitoring
│
├── lib/                   # Utilities
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript types
└── prisma/                # Prisma schema
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run format` - Format code with Prettier
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm test` - Run tests
- `npm run test:e2e` - Run end-to-end tests

## Development Phases

1. ✅ **Foundation Setup** - Project initialization, database, authentication
2. 🔄 **Core Features** - Menu, QR codes, orders, customer interface
3. ⏳ **Staff & Kitchen** - Staff dashboard, KDS, real-time updates
4. ⏳ **Advanced Features** - Payments, inventory, analytics, WhatsApp
5. ⏳ **Admin & Advanced** - Admin dashboard, loyalty, recipes
6. ⏳ **Testing & Optimization** - Tests, performance, security
7. ⏳ **Deployment** - Production deployment, monitoring, docs

## Contributing

This is a private project. For questions or support, please refer to the project documentation.

## License

Private - All rights reserved

---

**Built with ❤️ for modern restaurants**

