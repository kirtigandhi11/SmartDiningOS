# ✅ Pre-Deployment Checklist

Complete checklist before deploying SmartDiningOS to production.

## 🔐 Authentication & Security

- [x] All API routes have authentication (✅ Complete - See API_AUTHENTICATION_AUDIT.md)
- [x] Admin routes require ADMIN role
- [x] Cloudflare API routes protected (✅ Just added)
- [ ] Environment variables secured (not in Git)
- [x] `.env` file in `.gitignore`
- [ ] API keys rotated and secure
- [ ] Review public routes (see API_AUTHENTICATION_AUDIT.md)

## ☁️ Cloudflare Setup

- [ ] Cloudflare API token created
- [ ] Zone ID configured: `4dca478276634dc9a69b51de85530f00`
- [ ] Account ID configured: `d130e5ca3f42a08b5ab9917e99874c16`
- [ ] API token tested: `npx tsx scripts/test/test-cloudflare.ts`
- [ ] Cache purging integrated in menu updates (✅ Done)
- [ ] Cache purging integrated in order updates (✅ Done)
- [ ] Cloudflare CDN enabled for domain
- [ ] SSL certificate active (automatic with Cloudflare)

## 🗄️ Database

- [ ] Database migrations run
- [ ] Database connection string configured
- [ ] Database backups enabled
- [ ] Seed data loaded (if needed)

## 🌐 Domain & DNS

- [ ] Domain registered (Cloudflare Registrar or other)
- [ ] DNS records configured
- [ ] Nameservers updated (if using Cloudflare)
- [ ] SSL certificate active
- [ ] Email configured (Zoho Mail or Cloudflare Email Routing)

## 📧 Email Service

- [ ] Resend API key configured
- [ ] Email templates tested
- [ ] From email address set
- [ ] Email delivery tested

## 💳 Payment Gateways

- [ ] Stripe keys configured (test/production)
- [ ] Razorpay keys configured
- [ ] PhonePe keys configured (✅ Webhook added)
- [ ] Webhook endpoints configured:
  - [ ] Stripe webhook: `/api/payments/webhook/stripe`
  - [ ] Razorpay webhook: `/api/payments/webhook/razorpay`
  - [ ] PhonePe webhook: `/api/payments/webhook/phonepay` ✅ New
- [ ] Payment flows tested

## 🔔 Notifications

- [ ] Firebase Cloud Messaging configured (if using)
- [ ] Push notifications tested
- [ ] SMS/WhatsApp configured (Twilio/TextBee)
- [ ] Notification templates ready

## 🚀 Deployment Platform (Vercel)

- [ ] Vercel account created
- [ ] Project linked to Vercel
- [ ] Environment variables added to Vercel:
  - [ ] `DATABASE_URL`
  - [ ] `NEXTAUTH_SECRET`
  - [ ] `NEXTAUTH_URL` (production URL)
  - [ ] `CLOUDFLARE_API_TOKEN`
  - [ ] `CLOUDFLARE_ZONE_ID`
  - [ ] `CLOUDFLARE_ACCOUNT_ID`
  - [ ] `RESEND_API_KEY`
  - [ ] `STRIPE_SECRET_KEY`
  - [ ] `RAZORPAY_KEY_SECRET`
  - [ ] `PHONEPE_MERCHANT_ID`
  - [ ] `PHONEPE_SALT_KEY`
  - [ ] `PHONEPE_WEBHOOK_USERNAME`
  - [ ] `PHONEPE_WEBHOOK_PASSWORD`
  - [ ] All other required env vars
- [ ] Build command: `npm run build`
- [ ] Output directory: `.next`
- [ ] Node version: 18.x or higher

## 🧪 Testing

- [ ] Local development tested
- [ ] Cloudflare API tested
- [ ] Menu updates tested (cache purging)
- [ ] Order updates tested (cache purging)
- [ ] Authentication tested
- [ ] Payment flows tested
- [ ] Real-time features tested (Socket.io)

## 📊 Monitoring & Analytics

- [ ] UptimeRobot monitoring configured
- [ ] Google Analytics configured
- [ ] Sentry error tracking configured
- [ ] Cloudflare Analytics enabled

## 📝 Code Quality

- [ ] Linting passed: `npm run lint`
- [ ] Type checking passed: `npm run type-check`
- [ ] Tests passed (if applicable)
- [ ] No console errors in production build
- [ ] Environment variables validated

## 🔄 Post-Deployment

- [ ] Verify production URL works
- [ ] Test authentication flow
- [ ] Test menu CRUD operations
- [ ] Test order creation and updates
- [ ] Verify cache purging works
- [ ] Check Cloudflare cache status
- [ ] Monitor error logs
- [ ] Test payment flows
- [ ] Verify email delivery
- [ ] Check analytics tracking

## 🎯 Quick Deployment Commands

### Test Locally First
```bash
npm run build
npm run start
```

### Deploy to Vercel Preview
```bash
npm run deploy
```

### Deploy to Production
```bash
npm run deploy:prod
```

### Or Use PowerShell Script
```powershell
.\scripts\deploy.ps1 -Environment production
```

## 📚 Documentation

- [ ] README.md updated
- [ ] Deployment guide reviewed
- [ ] Environment variables documented
- [ ] API documentation updated

## 🔗 Important Links

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Cloudflare Dashboard:** https://dash.cloudflare.com
- **Supabase Dashboard:** https://app.supabase.com
- **Cloudinary Dashboard:** https://cloudinary.com/console

---

## ✅ Ready to Deploy?

Once all items are checked, you're ready to deploy!

**Deploy Command:**
```bash
npm run deploy:prod
```

**Or:**
```powershell
.\scripts\deploy.ps1 -Environment production
```

---

**Last Updated:** 2024
**Status:** Ready for deployment 🚀

