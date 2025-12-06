# 🚀 Quick Deployment Guide

## Prerequisites Checklist

- [x] Node.js 18+ installed
- [x] Vercel CLI installed (`vercel --version` shows 48.0.3)
- [ ] Logged in to Vercel (`vercel login`)
- [ ] Project linked to Vercel (`vercel link`)
- [ ] Environment variables configured in Vercel dashboard

## Step-by-Step Deployment

### 1. Login to Vercel

```powershell
vercel login
```

This will open your browser for authentication. Follow the prompts to log in.

### 2. Link Your Project

```powershell
vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz
```

Or use the deployment script which will do this automatically:
```powershell
.\scripts\deploy.ps1
```

### 3. Configure Environment Variables

Go to [Vercel Dashboard](https://vercel.com/dashboard) → Your Project → Settings → Environment Variables

Add all required variables from your `.env.example` file. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete list.

### 4. Deploy

**Option A: Using the deployment script (Recommended)**
```powershell
.\scripts\deploy.ps1 -Environment preview
```

**Option B: Using npm scripts**
```bash
npm run deploy        # Preview
npm run deploy:prod   # Production
```

**Option C: Direct Vercel CLI**
```bash
vercel              # Preview
vercel --prod       # Production
```

## What Was Created

1. ✅ **Deployment Script**: `scripts/deploy.ps1`
   - Checks prerequisites
   - Installs Vercel CLI if needed
   - Links project automatically
   - Runs linting and type checking
   - Deploys to Vercel

2. ✅ **Deployment Documentation**: `docs/setup/DEPLOYMENT.md`
   - Complete deployment guide
   - Environment variables setup
   - Troubleshooting guide
   - Best practices

3. ✅ **npm Scripts**: Added to `package.json`
   - `npm run deploy` - Preview deployment
   - `npm run deploy:prod` - Production deployment

4. ✅ **README Updated**: Added deployment section

## Next Steps

1. **Login to Vercel**: Run `vercel login`
2. **Link Project**: Run `vercel link --project prj_W1LXrkn8rBfGUdRg5tXUEAg3lSCz`
3. **Set Environment Variables**: Configure in Vercel dashboard
4. **Deploy**: Run `.\scripts\deploy.ps1` or `npm run deploy`

## Need Help?

- See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed documentation
- Check [Troubleshooting](./DEPLOYMENT.md#troubleshooting) section
- Review Vercel dashboard logs

---

**Ready to deploy?** Run `vercel login` to get started!

