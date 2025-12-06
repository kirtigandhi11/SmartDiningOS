# ⚡ Quick Cloud Setup Guide

## 🎯 Recommended Free Stack (Best Performance)

```
✅ Domain:       Cloudflare Registrar (~$8-10/year) ⭐ Recommended
                 OR Vercel subdomain (free: yourname.vercel.app)
✅ Email:        Zoho Mail (free) or Cloudflare Email Routing (free)
✅ SSL:          Let's Encrypt (free, automatic)
✅ Frontend:     Vercel (100GB/month bandwidth)
✅ Database:     Supabase (500MB, 2GB bandwidth)
✅ Storage:      Cloudinary (25GB images) + Supabase (1GB files) + R2 (10GB)
✅ CDN:          Cloudflare (Unlimited bandwidth)
✅ Real-time:    Supabase Realtime (Free)
✅ Monitoring:   UptimeRobot (free)
✅ Analytics:    Google Analytics (free)
✅ Error Tracking: Sentry (free tier)
```

**Total Cost:** $0-10/year (only domain cost, or $0 with free subdomain!)  
**Total Storage:** ~46GB across different services  
**Total Bandwidth:** ~127GB/month (effectively unlimited with Cloudflare)

---

## 🚀 Quick Setup Steps

### 0. Domain & Email Setup (Do This First!)

**Domain Options:**

**Option A - Professional Domain (Recommended):**
1. Register domain: <https://cloudflare.com/products/registrar> (~$8-10/year)
   - Best value: at-cost pricing + free privacy protection
2. Transfer DNS to Cloudflare (free)

**Option B - Free Subdomain (For Testing):**
1. Use Vercel subdomain: `yourname.vercel.app` (free, automatic)
2. Or Netlify: `yourname.netlify.app` (free)
3. Or GitHub Pages: `yourname.github.io` (free)

**Note:** Freenom (free .tk/.ml domains) is currently unavailable for new registrations.

**Email:**
1. **Option A - Zoho Mail (Recommended):**
   - Sign up: <https://zoho.com/mail>
   - Add custom domain
   - Get 5GB free email storage

2. **Option B - Cloudflare Email Routing (Free Forwarding):**
   - Use Cloudflare Email Routing (free)
   - Forward to Gmail/Outlook
   - Unlimited forwarding

**SSL:**
- Automatic with Vercel/Cloudflare (Let's Encrypt)
- No setup needed!

### 1. Vercel (Already Configured!)
```bash
# Just deploy!
npm run deploy:prod
```

### 2. Supabase Database
1. Sign up: <https://supabase.com>
2. Create project
3. Copy connection string
4. Update `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
   ```
5. Run migrations:
   ```bash
   npm run db:migrate
   ```

### 3. Cloudinary (Already in config!)
1. Sign up: <https://cloudinary.com>
2. Get API keys
3. Update `.env`:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

### 4. Additional Storage (Optional)

**For large files:** Cloudflare R2 (<https://cloudflare.com/products/r2>)
- 10GB free storage
- Unlimited bandwidth (no egress fees!)
- S3-compatible

**For backups:** Backblaze B2 (<https://backblaze.com/b2>)
- 10GB free forever
- Very cheap after free tier

### 5. Cloudflare CDN (Optional but Recommended)
1. Sign up: <https://cloudflare.com>
2. Add your domain
3. Update nameservers
4. Enable: SSL, Always HTTPS, Auto Minify

**Cloudflare API Setup (Optional):**
- Your Zone ID: `4dca478276634dc9a69b51de85530f00`
- Your Account ID: `d130e5ca3f42a08b5ab9917e99874c16`
- Create API token: <https://dash.cloudflare.com/profile/api-tokens>
- See [Cloudflare API Setup Guide](./CLOUDFLARE_API_SETUP.md) for details

### 6. Essential Free Services

**Monitoring:**
- UptimeRobot: <https://uptimerobot.com> (50 monitors free)

**Analytics:**
- Google Analytics: <https://analytics.google.com> (free)
- Or Cloudflare Analytics (included with Cloudflare)

**Error Tracking:**
- Sentry: <https://sentry.io> (5,000 events/month free)

**Email Service (Already in project!):**
- Resend: <https://resend.com> (3,000 emails/month free)

---

## 📊 Alternative Options

### Option A: Everything on Railway
- Railway hosting + PostgreSQL
- $5 credit/month (usually enough)
- Simple setup

### Option B: Render + Neon
- Render for hosting
- Neon for database
- Good separation

---

## 💡 Pro Tips

1. **Use Cloudflare** - Saves 80-90% bandwidth costs + free SSL
2. **Get domain from Cloudflare** - At-cost pricing, free privacy protection
3. **Use Zoho Mail** - Free professional email with custom domain
4. **SSL is automatic** - Let's Encrypt via hosting/CDN (no setup needed!)
5. **Optimize images** - Use Cloudinary transformations (WebP, AVIF)
6. **Enable caching** - Reduce API calls
7. **Monitor usage** - Set up UptimeRobot alerts before limits
8. **Multi-storage strategy** - Use different services for different needs
9. **Compress files** - Reduce storage usage
10. **Use Cloudflare R2** - For high-bandwidth files (no egress fees!)

---

## 🔗 Quick Links

- [Full Guide](./CLOUD_INFRASTRUCTURE.md)
- [Vercel Dashboard](<https://vercel.com/dashboard>)
- [Supabase Dashboard](<https://app.supabase.com>)
- [Cloudinary Dashboard](<https://cloudinary.com/console>)

