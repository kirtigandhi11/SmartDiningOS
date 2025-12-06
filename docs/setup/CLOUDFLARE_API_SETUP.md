# 🔧 Cloudflare API Setup Guide

This guide explains how to configure and use Cloudflare API in SmartDiningOS.

## 📋 Prerequisites

- Cloudflare account with a domain added
- API token with appropriate permissions
- Zone ID and Account ID from your Cloudflare dashboard

## 🔑 Getting Your Cloudflare Credentials

### 1. Get Your Zone ID

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Select your domain
3. Scroll down to the **API** section on the right sidebar
4. Copy your **Zone ID**: `4dca478276634dc9a69b51de85530f00`

### 2. Get Your Account ID

1. In the Cloudflare Dashboard, select your domain
2. Scroll down to the **API** section
3. Copy your **Account ID**: `d130e5ca3f42a08b5ab9917e99874c16`

### 3. Create API Token

📖 **For detailed step-by-step instructions, see:** [Cloudflare API Token Creation Steps](./CLOUDFLARE_API_TOKEN_STEPS.md)

**Quick Steps:**
1. Go to [API Tokens](https://dash.cloudflare.com/profile/api-tokens)
2. Click **"Create Token"** button
3. Click **"Create Custom Token"** (or use "Edit zone DNS" template)
4. Add these permissions:
   - Zone: DNS → Edit
   - Zone: Zone Settings → Edit
   - Zone: Cache Purge → Edit
   - Zone: Zone → Read
   - Zone: Analytics → Read
5. Set Zone Resources: Include → Specific zone → `smartdiningos.com`
6. Name token: `SmartDiningOS API Token`
7. Click **"Continue to summary"** → **"Create Token"**
8. **⚠️ Copy token immediately** (you won't see it again!)

## ⚙️ Configuration

### Add to Environment Variables

Add these to your `.env` file:

```env
# Cloudflare
CLOUDFLARE_API_TOKEN="your_api_token_here"
CLOUDFLARE_ZONE_ID="4dca478276634dc9a69b51de85530f00"
CLOUDFLARE_ACCOUNT_ID="d130e5ca3f42a08b5ab9917e99874c16"
```

**Your Current Credentials:**
- Zone ID: `4dca478276634dc9a69b51de85530f00`
- Account ID: `d130e5ca3f42a08b5ab9917e99874c16`
- API Token: (Create one from the steps above)

## 🚀 Usage Examples

### Basic Usage

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

// Check if configured
if (cloudflareService.isConfigured()) {
  console.log('Cloudflare is configured');
}
```

### DNS Management

```typescript
// Get all DNS records
const records = await cloudflareService.getDNSRecords();

// Get specific type of records
const aRecords = await cloudflareService.getDNSRecords('A');

// Create a new DNS record
const newRecord = await cloudflareService.createDNSRecord({
  type: 'A',
  name: 'subdomain',
  content: '192.0.2.1',
  ttl: 3600,
  proxied: true, // Enable Cloudflare proxy
});

// Update DNS record
await cloudflareService.updateDNSRecord('record_id', {
  content: '192.0.2.2',
});

// Delete DNS record
await cloudflareService.deleteDNSRecord('record_id');
```

### Cache Management

```typescript
// Purge entire cache
await cloudflareService.purgeAllCache();

// Purge specific URLs
await cloudflareService.purgeCacheByURLs([
  'https://yourdomain.com/page1',
  'https://yourdomain.com/page2',
]);

// Purge by cache tags
await cloudflareService.purgeCacheByTags(['menu', 'prices']);
```

### Analytics

```typescript
// Get zone analytics
const analytics = await cloudflareService.getZoneAnalytics(
  '2024-01-01T00:00:00Z',
  '2024-01-31T23:59:59Z'
);
```

### Zone Settings

```typescript
// Get all zone settings
const settings = await cloudflareService.getZoneSettings();

// Update a setting (e.g., enable Always Use HTTPS)
await cloudflareService.updateZoneSetting('always_use_https', {
  value: 'on',
});
```

## 📝 API Route Example

Create an API route to manage DNS records:

```typescript
// app/api/admin/cloudflare/dns/route.ts
import { cloudflareService } from '@/lib/services/cloudflare.service';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    if (!cloudflareService.isConfigured()) {
      return NextResponse.json(
        { error: 'Cloudflare not configured' },
        { status: 500 }
      );
    }

    const response = await cloudflareService.getDNSRecords();
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch DNS records' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await cloudflareService.createDNSRecord(body);
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create DNS record' },
      { status: 500 }
    );
  }
}
```

## 🔒 Security Best Practices

1. **Never commit API tokens** to version control
2. **Use environment variables** for all credentials
3. **Limit API token permissions** to only what's needed
4. **Rotate tokens regularly** for security
5. **Use server-side only** - never expose API tokens to client

## 🎯 Common Use Cases

### 1. Auto-purge cache on content update

```typescript
// After updating menu items
await cloudflareService.purgeCacheByTags(['menu', 'prices']);
```

### 2. Dynamic subdomain creation

```typescript
// Create subdomain for new restaurant location
await cloudflareService.createDNSRecord({
  type: 'CNAME',
  name: 'location1',
  content: 'restaurant.com',
  proxied: true,
});
```

### 3. Monitor bandwidth usage

```typescript
const analytics = await cloudflareService.getZoneAnalytics();
const bandwidth = analytics.result.totals?.bandwidth;
console.log(`Bandwidth used: ${bandwidth} bytes`);
```

## 📚 API Reference

Full Cloudflare API documentation:
- [Cloudflare API Docs](https://developers.cloudflare.com/api/)
- [DNS Records API](https://developers.cloudflare.com/api/operations/dns-records-for-a-zone-list-dns-records)
- [Cache Purge API](https://developers.cloudflare.com/api/operations/zone-purge-files-by-url)
- [Analytics API](https://developers.cloudflare.com/analytics/analytics-api/)

## 🐛 Troubleshooting

### Error: "Cloudflare API token not configured"

- Check that `CLOUDFLARE_API_TOKEN` is set in `.env`
- Restart your development server after adding env variables

### Error: "Cloudflare Zone ID not configured"

- Verify `CLOUDFLARE_ZONE_ID` is set correctly
- Check that the Zone ID matches your domain

### Error: "401 Unauthorized"

- Verify your API token is correct
- Check token permissions include required scopes
- Ensure token hasn't expired

### Error: "403 Forbidden"

- Check API token has correct permissions
- Verify token is scoped to correct zone

## ✅ Verification

Test your configuration:

```typescript
import { cloudflareService } from '@/lib/services/cloudflare.service';

// Check configuration
console.log(cloudflareService.getConfig());

// Test API connection
try {
  const zoneInfo = await cloudflareService.getZoneInfo();
  console.log('✅ Cloudflare API connected:', zoneInfo.result.name);
} catch (error) {
  console.error('❌ Cloudflare API error:', error);
}
```

---

**Your Current Configuration:**
- ✅ Zone ID: `4dca478276634dc9a69b51de85530f00`
- ✅ Account ID: `d130e5ca3f42a08b5ab9917e99874c16`
- ⚠️ API Token: Create one following the steps above

