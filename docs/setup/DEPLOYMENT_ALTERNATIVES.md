# 🚀 Alternative Deployment Options

Since SmartDiningOS uses Socket.IO with a custom server, Vercel's serverless platform won't support the real-time features. Here are better deployment options:

## Recommended Platforms

### 1. Railway (Recommended) ⭐

Railway supports full Node.js applications with WebSocket support.

**Quick Deploy:**
1. Sign up at [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect Next.js and set up:
   - Build Command: `npm run build`
   - Start Command: `npm start`
5. Add environment variables in Railway dashboard
6. Add PostgreSQL database from Railway's database service
7. Set `DATABASE_URL` from Railway's database connection string

**Environment Variables:**
- Copy all variables from `.env.example`
- Set `NODE_ENV=production`
- Update URLs to your Railway domain
- Set `NEXT_PUBLIC_APP_URL=https://your-app.railway.app`

**Pros:**
- ✅ Full WebSocket support
- ✅ PostgreSQL included
- ✅ Easy setup
- ✅ Automatic HTTPS
- ✅ Free tier available

---

### 2. Render

Render supports full-stack applications with persistent connections.

**Deploy Steps:**
1. Sign up at [render.com](https://render.com)
2. Create a new "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add PostgreSQL database from Render dashboard
6. Set environment variables
7. Deploy

**Environment Variables:**
- Set all variables from `.env.example`
- `DATABASE_URL` from Render's PostgreSQL service
- `NODE_ENV=production`
- Update all URLs to Render domain

**Pros:**
- ✅ WebSocket support
- ✅ PostgreSQL available
- ✅ Free tier
- ✅ Auto-deploy from Git

---

### 3. Fly.io

Fly.io provides global deployment with WebSocket support.

**Deploy Steps:**
1. Install Fly CLI: `powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"`
2. Sign up: `fly auth signup`
3. Create app: `fly launch`
4. Configure `fly.toml`:
```toml
app = "your-app-name"
primary_region = "iad"

[build]
  builder = "heroku/buildpacks:20"

[env]
  PORT = "3000"
  NODE_ENV = "production"

[[services]]
  internal_port = 3000
  protocol = "tcp"
  [[services.ports]]
    handlers = ["http", "tls"]
    port = 80
  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443

[[services.tcp_checks]]
  interval = "15s"
  timeout = "2s"
  grace_period = "1s"
```

5. Add PostgreSQL: `fly postgres create`
6. Attach database: `fly postgres attach --app your-app-name <postgres-app-name>`
7. Set environment variables: `fly secrets set KEY=value`
8. Deploy: `fly deploy`

**Pros:**
- ✅ Global edge deployment
- ✅ WebSocket support
- ✅ PostgreSQL available
- ✅ Great performance

---

### 4. DigitalOcean App Platform

**Deploy Steps:**
1. Sign up at [digitalocean.com](https://digitalocean.com)
2. Go to App Platform → Create App
3. Connect GitHub repository
4. Configure:
   - **Type:** Web Service
   - **Build Command:** `npm run build`
   - **Run Command:** `npm start`
   - **HTTP Port:** 3000
5. Add PostgreSQL database component
6. Set environment variables
7. Deploy

**Pros:**
- ✅ WebSocket support
- ✅ Managed PostgreSQL
- ✅ Scalable
- ✅ Good documentation

---

## Docker Deployment (Any Platform)

Create a `Dockerfile` for universal deployment:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/server.js ./server.js
COPY --from=builder /app/next.config.js ./next.config.js

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

Then deploy to:
- Railway
- Render
- Fly.io
- DigitalOcean
- AWS ECS
- Google Cloud Run
- Azure Container Instances

---

## Environment Variables Checklist

Make sure to set these in your deployment platform:

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for NextAuth
- `NEXTAUTH_URL` - Your production URL
- `NEXT_PUBLIC_APP_URL` - Your production URL
- `NEXT_PUBLIC_URL` - Your production URL
- `NEXT_PUBLIC_SOCKET_URL` - Your production URL (for Socket.IO)
- `ENCRYPTION_SECRET` - 32-character encryption key
- `NODE_ENV=production`

### Optional (but recommended)
- `NEXT_PUBLIC_ENABLE_WEBSOCKET=true` - Enable Socket.IO
- Payment gateway keys (Razorpay, Stripe, etc.)
- Email service keys (Resend)
- SMS service keys (Twilio, TextBee)

---

## Post-Deployment Steps

1. **Run Database Migrations:**
   ```bash
   npx prisma migrate deploy
   ```

2. **Seed Database (if needed):**
   ```bash
   npm run seed
   ```

3. **Verify Deployment:**
   - Check application loads
   - Test API routes
   - Verify Socket.IO connections
   - Test authentication
   - Check database connections

4. **Monitor Logs:**
   - Use platform's logging dashboard
   - Set up error tracking (Sentry, etc.)
   - Monitor performance metrics

---

## Migration from Vercel

If you've been using Vercel and want to migrate:

1. Export environment variables from Vercel dashboard
2. Set up new platform (Railway/Render/etc.)
3. Import environment variables
4. Update `DATABASE_URL` to new database
5. Run migrations: `npx prisma migrate deploy`
6. Update DNS/Custom domain if needed
7. Test thoroughly before switching traffic

---

## Recommendation

**For SmartDiningOS, we recommend Railway** because:
- Easiest setup
- Full WebSocket support
- Built-in PostgreSQL
- Great developer experience
- Free tier sufficient for testing

---

**Need Help?** Check platform-specific documentation or contact support.

