# Development Setup Guide

This guide will help you set up SmartDiningOS for local development.

## Quick Start

### 1. Run the Setup Script

**Windows (PowerShell):**
```powershell
.\scripts\setup.ps1
# or
npm run dev:setup
```

**Mac/Linux:**
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

The setup script will:
- ✅ Create `.env` file from `.env.example`
- ✅ Generate secure secrets automatically
- ✅ Configure development URLs
- ✅ Install dependencies
- ✅ Generate Prisma client
- ✅ Detect your local IP address

### 2. Configure Database

Edit your `.env` file and update the database URL:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/smartdiningos?schema=public"
```

### 3. Set Up Database

```bash
# Run migrations
npm run db:migrate

# (Optional) Seed with sample data
npm run seed
```

### 4. Start Development Server

**Localhost only:**
```bash
npm run dev
```

**Network access (for testing on mobile devices):**
```bash
npm run dev:network
```

Then access:
- Local: `http://localhost:3000`
- Network: `http://YOUR_IP:3000` (update `.env` with your IP first)

## Development Configuration

### Environment Variables

The setup script automatically configures these for development:

```env
NODE_ENV="development"
MOCK_SMS="true"                    # Use mock SMS instead of real API
NEXT_PUBLIC_ENABLE_WEBSOCKET="true" # Enable real-time features
```

### Development Features Enabled

- ✅ **Mock SMS**: No need for Twilio/TextBee API keys
- ✅ **WebSocket**: Real-time updates enabled
- ✅ **Hot Reload**: Automatic code refresh
- ✅ **Error Overlay**: Detailed error messages
- ✅ **Network Access**: Test on mobile devices

### Optional: Network Access Setup

If you want to test on mobile devices or other computers:

1. **Find your IP address:**
   ```powershell
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. **Update `.env` with your IP:**
   ```env
   NEXTAUTH_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_APP_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_URL="http://192.168.1.100:3000"
   NEXT_PUBLIC_SOCKET_URL="http://192.168.1.100:3000"
   ```

3. **Start with network flag:**
   ```bash
   npm run dev:network
   ```

4. **Access from other devices:**
   - Use `http://YOUR_IP:3000` on any device on the same network

## Development Tools

### Database Management

```bash
# Open Prisma Studio (Database GUI)
npm run db:studio

# Generate Prisma client after schema changes
npm run db:generate

# Push schema changes to database
npm run db:push

# Create and run migrations
npm run db:migrate
```

### Code Quality

```bash
# Run linter
npm run lint

# Type check
npm run type-check

# Format code
npm run format

# Check formatting
npm run format:check
```

### Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# E2E tests
npm run test:e2e
```

## Common Development Tasks

### Adding a New Feature

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes
3. Run linter: `npm run lint`
4. Test locally: `npm run dev`
5. Commit: `git commit -m "feat: add my feature"`

### Database Changes

1. Update `prisma/schema.prisma`
2. Generate client: `npm run db:generate`
3. Create migration: `npm run db:migrate`
4. Test migration: `npm run db:studio`

### Debugging

- **Server logs**: Check terminal where `npm run dev` is running
- **Browser console**: Check browser DevTools
- **Database**: Use `npm run db:studio` to inspect data
- **Network**: Check Network tab in DevTools for API calls

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process on port 3000 (Mac/Linux)
lsof -ti:3000 | xargs kill
```

### Database Connection Issues

1. Check PostgreSQL is running
2. Verify `DATABASE_URL` in `.env`
3. Test connection: `npm run db:studio`

### Module Not Found Errors

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

### Prisma Client Out of Sync

```bash
npm run db:generate
```

## Next Steps

- 📖 Read [API Documentation](./API_KEYS_SETUP.md)
- 🔐 Set up [Authentication](./AUTHENTICATION_SECURITY.md)
- 📱 Configure [Network Access](./NETWORK_SETUP.md)
- 🚀 Check [Deployment Guide](../README.md)

## Need Help?

- Check [Troubleshooting Guide](./TROUBLESHOOTING.md)
- Review [Technical Specifications](./TECHNICAL_SPECIFICATIONS.md)
- Open an issue on GitHub

