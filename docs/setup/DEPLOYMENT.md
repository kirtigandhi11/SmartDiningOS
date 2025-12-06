# 🚀 Deployment Guide

This guide covers deploying SmartDiningOS to Vercel.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Methods](#deployment-methods)
- [Environment Variables](#environment-variables)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

1. **Node.js 18+** installed
2. **Vercel account** (sign up at [vercel.com](https://vercel.com))
3. **Project linked** to Vercel (done automatically by setup script)
4. **Environment variables** configured in Vercel dashboard

## Quick Start

### Option 1: Using the Deployment Script (Recommended)

**Preview Deployment:**
```powershell
.\scripts\deploy.ps1
```

**Production Deployment:**
```powershell
.\scripts\deploy.ps1 -Environment production
```

**Skip Build (faster, Vercel will build):**
```powershell
.\scripts\deploy.ps1 -SkipBuild
```

**Skip Linting:**
```powershell
.\scripts\deploy.ps1 -SkipLint
```

### Option 2: Using npm Scripts

**Preview Deployment:**
```bash
npm run deploy
```

**Production Deployment:**
```bash
npm run deploy:prod
```

### Option 3: Using Vercel CLI Directly

**Preview Deployment:**
```bash
vercel
```

**Production Deployment:**
```bash
vercel --prod
```

## Deployment Methods

### 1. Automated Deployment Script

The `scripts/deploy.ps1` script provides:

- ✅ Prerequisites checking
- ✅ Vercel CLI installation (if needed)
- ✅ Project linking (if not already linked)
- ✅ Linting and type checking
- ✅ Local build verification
- ✅ Deployment execution
- ✅ Clear status messages

**Usage:**
```powershell
# Preview deployment
.\scripts\deploy.ps1

# Production deployment
.\scripts\deploy.ps1 -Environment production

# Skip build (Vercel builds automatically)
.\scripts\deploy.ps1 -SkipBuild

# Skip linting
.\scripts\deploy.ps1 -SkipLint
```

### 2. npm Scripts

Add convenience scripts to `package.json`:

```json
{
  "scripts": {
    "deploy": "vercel",
    "deploy:prod": "vercel --prod"
  }
}
```

Then run:
```bash
npm run deploy        # Preview
npm run deploy:prod    # Production
```

### 3. Vercel CLI

Direct CLI usage:

```bash
# Login (first time only)
vercel login

# Link project (first time only)
vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz

# Deploy
vercel              # Preview
vercel --prod       # Production
```

### 4. Git Integration (Automatic)

Vercel can automatically deploy on git push:

1. Connect your repository in Vercel dashboard
2. Configure build settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
   - **Install Command:** `npm install`
3. Push to your main branch to trigger production deployments
4. Push to other branches for preview deployments

## Environment Variables

### Required Variables

Set these in your Vercel project settings:

#### Database
```
DATABASE_URL=postgresql://user:password@host:5432/database?schema=public
```

#### NextAuth
```
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=https://your-domain.vercel.app
```

#### Public URLs
```
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXT_PUBLIC_URL=https://your-domain.vercel.app
NEXT_PUBLIC_SOCKET_URL=https://your-domain.vercel.app
```

#### Encryption
```
ENCRYPTION_SECRET=your-32-character-encryption-key-here
```

### Optional Variables

#### Email (Resend)
```
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

#### SMS/WhatsApp (Twilio)
```
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
MOCK_SMS=false
```

#### Payment Gateways
```
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### Setting Environment Variables in Vercel

1. Go to your project in [Vercel Dashboard](https://vercel.com/dashboard)
2. Navigate to **Settings** → **Environment Variables**
3. Add each variable:
   - **Key:** Variable name (e.g., `DATABASE_URL`)
   - **Value:** Variable value
   - **Environment:** Select `Production`, `Preview`, and/or `Development`
4. Click **Save**

### Environment-Specific Variables

You can set different values for different environments:

- **Production:** Used for production deployments
- **Preview:** Used for preview deployments (branches, PRs)
- **Development:** Used for local development (via `vercel dev`)

## Post-Deployment

### 1. Verify Deployment

After deployment, check:

- ✅ Build logs in Vercel dashboard
- ✅ Application loads correctly
- ✅ API routes respond
- ✅ Database connections work
- ✅ Environment variables are set

### 2. Monitor Logs

```bash
# View real-time logs
vercel logs

# View logs for specific deployment
vercel logs [deployment-url]
```

### 3. Check Deployment Status

```bash
# List all deployments
vercel ls

# Inspect specific deployment
vercel inspect [deployment-url]
```

### 4. Rollback if Needed

If deployment fails:

1. Go to Vercel dashboard
2. Navigate to **Deployments**
3. Find the last working deployment
4. Click **⋯** → **Promote to Production**

Or via CLI:
```bash
vercel rollback [deployment-url]
```

## Database Setup

### Using Vercel Postgres

1. In Vercel dashboard, go to **Storage**
2. Create a new **Postgres** database
3. Copy the connection string
4. Set `DATABASE_URL` in environment variables
5. Run migrations:

```bash
# Via Vercel CLI
vercel env pull .env.local
npx prisma migrate deploy

# Or via Vercel dashboard
# Add migration command to build settings
```

### Using External Database

1. Set `DATABASE_URL` in environment variables
2. Ensure database is accessible from Vercel's IP ranges
3. Run migrations manually or via build command

## Build Configuration

### Vercel Configuration File (vercel.json)

Create `vercel.json` in project root (optional):

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### Next.js Configuration

Ensure `next.config.js` is properly configured:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your configuration
}

module.exports = nextConfig
```

## Troubleshooting

### Build Failures

**Issue:** Build fails during deployment

**Solutions:**
1. Check build logs in Vercel dashboard
2. Test build locally: `npm run build`
3. Verify all dependencies are in `package.json`
4. Check for TypeScript errors: `npm run type-check`
5. Ensure environment variables are set

### Environment Variables Not Working

**Issue:** Environment variables not accessible in app

**Solutions:**
1. Verify variables are set in Vercel dashboard
2. Ensure variables are prefixed with `NEXT_PUBLIC_` for client-side access
3. Redeploy after adding new variables
4. Check variable names match exactly (case-sensitive)

### Database Connection Issues

**Issue:** Cannot connect to database

**Solutions:**
1. Verify `DATABASE_URL` is correct
2. Check database allows connections from Vercel IPs
3. Ensure database is running and accessible
4. Check SSL requirements (some databases require SSL)

### Deployment Hangs

**Issue:** Deployment process hangs or times out

**Solutions:**
1. Check build logs for errors
2. Increase build timeout in Vercel settings
3. Optimize build process (reduce dependencies, optimize images)
4. Check for infinite loops or blocking operations

### Preview Deployments Not Working

**Issue:** Preview deployments fail or don't trigger

**Solutions:**
1. Verify Git integration is connected
2. Check branch protection rules
3. Ensure `.vercel` folder is committed (or project is linked)
4. Verify build settings are correct

## Best Practices

1. **Always test locally first:**
   ```bash
   npm run build
   npm run start
   ```

2. **Use preview deployments for testing:**
   - Test changes before production
   - Share preview URLs with team
   - Verify environment variables work

3. **Monitor deployments:**
   - Check build logs regularly
   - Set up deployment notifications
   - Monitor error rates

4. **Keep environment variables secure:**
   - Never commit `.env` files
   - Use Vercel's environment variable management
   - Rotate secrets regularly

5. **Optimize build times:**
   - Use `.vercelignore` to exclude unnecessary files
   - Optimize dependencies
   - Use build caching

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Environment Variables Guide](https://vercel.com/docs/concepts/projects/environment-variables)
- [Vercel CLI Reference](https://vercel.com/docs/cli)

## Support

For deployment issues:

1. Check [Troubleshooting](#troubleshooting) section
2. Review Vercel dashboard logs
3. Check project documentation
4. Contact Vercel support if needed

---

**Last Updated:** $(Get-Date -Format "yyyy-MM-dd")

