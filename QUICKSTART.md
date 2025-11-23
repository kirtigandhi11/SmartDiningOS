# 🚀 Quick Start Guide

Get SmartDiningOS up and running in minutes!

## Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 13.0 or higher (or use a cloud database like Supabase)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure:

- **DATABASE_URL**: Your PostgreSQL connection string
  - Local: `postgresql://user:password@localhost:5432/smartdiningos?schema=public`
  - Supabase: Get from your Supabase project settings
- **NEXTAUTH_SECRET**: Generate a random string (use `openssl rand -base64 32`)
- **NEXTAUTH_URL**: Your app URL (e.g., `http://localhost:3000`)

### 3. Set Up Database

Generate Prisma client:

```bash
npm run db:generate
```

Create and run migrations:

```bash
npm run db:migrate
```

Or push schema directly (for development):

```bash
npm run db:push
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## First Steps

### Create an Admin User

You can create an admin user using Prisma Studio:

```bash
npm run db:studio
```

Or create a seed script in `prisma/seed.ts` and run:

```bash
npx prisma db seed
```

### Access the Application

- **Home**: http://localhost:3000
- **Login**: http://localhost:3000/auth/login
- **Dashboard**: http://localhost:3000/dashboard (requires login)
- **API Health**: http://localhost:3000/api/health

## Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Check TypeScript types
- `npm run format` - Format code with Prettier
- `npm run db:studio` - Open Prisma Studio (database GUI)

## Next Steps

1. **Set up your first restaurant** - Create a restaurant in the database
2. **Add menu items** - Populate your menu
3. **Create tables** - Set up table QR codes
4. **Configure payment gateways** - Add Razorpay/Stripe keys
5. **Set up WhatsApp** - Configure Baileys or WhatsApp Business API

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists
- Check firewall/network settings

### Authentication Issues

- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your app URL
- Clear browser cookies if needed

### Build Errors

- Delete `.next` folder and rebuild
- Clear node_modules and reinstall
- Check TypeScript errors: `npm run type-check`

## Need Help?

- Check the main [README.md](./README.md)
- Review the [Developer Guide](./README.md#development-phases)
- Check Prisma documentation: https://www.prisma.io/docs

---

Happy coding! 🎉

