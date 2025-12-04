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
# Local development (localhost only)
npm run dev

# Network development (accessible from other devices on your network)
npm run dev:network
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Network Access:** If you want to access the app from other devices on your network:
1. Run `npm run dev:network` instead of `npm run dev`
2. Find your local IP address (e.g., `192.168.1.100`)
3. Update `.env` file:
   - Set `NEXTAUTH_URL="http://YOUR_IP:3000"`
   - Set `NEXT_PUBLIC_APP_URL="http://YOUR_IP:3000"`
   - Set `NEXT_PUBLIC_URL="http://YOUR_IP:3000"`
   - Set `NEXT_PUBLIC_SOCKET_URL="http://YOUR_IP:3000"`
4. Access from other devices: `http://YOUR_IP:3000`

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── (admin)/           # Admin route group
│   ├── (customer)/        # Customer route group
│   ├── (kitchen)/         # Kitchen route group
│   ├── (staff)/           # Staff route group
│   ├── api/               # API routes
│   └── [pages]           # App pages
│
├── components/            # React Components
│   ├── ui/                # Base UI components
│   ├── admin/             # Admin components
│   ├── customer/          # Customer components
│   ├── kitchen/           # Kitchen components
│   ├── menu/              # Menu components
│   ├── orders/            # Order components
│   └── [other features]   # Feature components
│
├── core/                  # Core Application Logic
│   ├── auth/              # Authentication core
│   └── services/          # Core infrastructure services
│
├── lib/                   # Shared Libraries
│   ├── api/               # API client functions
│   ├── services/          # Business logic services
│   ├── utils/             # Utility functions
│   └── validations/       # Validation schemas
│
├── docs/                  # Documentation
│   ├── guides/            # How-to guides
│   ├── database/          # Database docs
│   ├── features/         # Feature docs
│   ├── fixes/             # Bug fixes
│   ├── phases/           # Phase planning
│   └── setup/            # Setup guides
│
├── hooks/                 # Custom React hooks
├── scripts/               # Utility scripts
├── stores/                # State management
├── types/                 # TypeScript types
└── prisma/                # Prisma schema
```

For detailed structure information, see [`docs/STRUCTURE_GUIDE.md`](./docs/STRUCTURE_GUIDE.md).

## Deployment

SmartDiningOS is configured for deployment on Vercel. See the [Deployment Guide](./docs/setup/DEPLOYMENT.md) for detailed instructions.

### Quick Deploy

**Preview Deployment:**
```bash
npm run deploy
```

**Production Deployment:**
```bash
npm run deploy:prod
```

**Using Deployment Script:**
```powershell
.\scripts\deploy.ps1 -Environment production
```

For more deployment options and troubleshooting, see [`docs/setup/DEPLOYMENT.md`](./docs/setup/DEPLOYMENT.md).

## Available Scripts

### Development
- `npm run dev` - Start development server
- `npm run dev:network` - Start development server (network accessible)
- `npm run dev:setup` - Run setup script (PowerShell)

### Building & Testing
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run format` - Format code with Prettier
- `npm test` - Run tests
- `npm run test:e2e` - Run end-to-end tests

### Database
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

### Deployment
- `npm run deploy` - Deploy to Vercel (preview)
- `npm run deploy:prod` - Deploy to Vercel (production)
- `.\scripts\deploy.ps1` - Run deployment script (PowerShell)

## Development Phases

1. ✅ **Foundation Setup** - Project initialization, database, authentication
2. 🔄 **Core Features** - Menu, QR codes, orders, customer interface
3. ⏳ **Staff & Kitchen** - Staff dashboard, KDS, real-time updates
4. ⏳ **Advanced Features** - Payments, inventory, analytics, WhatsApp
5. ⏳ **Admin & Advanced** - Admin dashboard, loyalty, recipes
6. ⏳ **Testing & Optimization** - Tests, performance, security
7. ✅ **Deployment** - Production deployment, monitoring, docs

## Contributing

This is a private project. For questions or support, please refer to the project documentation.

## License

Private - All rights reserved

---

**Built with ❤️ for modern restaurants**

