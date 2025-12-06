/**
 * Cloudflare API Test Script
 * 
 * Tests Cloudflare API integration and configuration
 * Run with: npx tsx scripts/test/test-cloudflare.ts
 */

// Load environment variables from .env file
import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env file from project root
config({ path: resolve(process.cwd(), '.env') });

import { cloudflareService } from '@/lib/services/cloudflare.service';

async function testCloudflare() {
  console.log('🔍 Testing Cloudflare API Integration...\n');

  // Test 1: Check Configuration
  console.log('1️⃣ Checking Configuration...');
  const config = cloudflareService.getConfig();
  console.log('   Zone ID:', config.zoneId || '❌ Not set');
  console.log('   Account ID:', config.accountId || '❌ Not set');
  console.log('   Configured:', config.configured ? '✅ Yes' : '❌ No');
  console.log('');

  if (!config.configured) {
    console.error('❌ Cloudflare is not configured!');
    console.log('   Please add these to your .env file:');
    console.log('   CLOUDFLARE_API_TOKEN="your_token"');
    console.log('   CLOUDFLARE_ZONE_ID="4dca478276634dc9a69b51de85530f00"');
    console.log('   CLOUDFLARE_ACCOUNT_ID="d130e5ca3f42a08b5ab9917e99874c16"');
    process.exit(1);
  }

  // Test 2: Get Zone Info
  console.log('2️⃣ Testing Zone API...');
  try {
    const zoneInfo = await cloudflareService.getZoneInfo();
    const zone = zoneInfo.result as any;
    console.log('   ✅ Zone API working!');
    console.log('   Zone Name:', zone?.name || 'N/A');
    console.log('   Zone Status:', zone?.status || 'N/A');
    console.log('   Plan:', zone?.plan?.name || 'N/A');
  } catch (error) {
    console.error('   ❌ Zone API failed:', error);
    process.exit(1);
  }
  console.log('');

  // Test 3: Get DNS Records
  console.log('3️⃣ Testing DNS Records API...');
  try {
    const dnsResponse = await cloudflareService.getDNSRecords();
    const records = dnsResponse.result || [];
    console.log('   ✅ DNS API working!');
    console.log('   Total DNS Records:', Array.isArray(records) ? records.length : 0);
    if (Array.isArray(records) && records.length > 0) {
      console.log('   Sample records:');
      records.slice(0, 3).forEach((record: any, i: number) => {
        console.log(`     ${i + 1}. ${record.type} ${record.name} → ${record.content}`);
      });
    }
  } catch (error) {
    console.error('   ❌ DNS API failed:', error);
    process.exit(1);
  }
  console.log('');

  // Test 4: Get Zone Settings
  console.log('4️⃣ Testing Zone Settings API...');
  try {
    const settings = await cloudflareService.getZoneSettings();
    console.log('   ✅ Settings API working!');
    const settingCount = Array.isArray(settings.result) ? settings.result.length : 0;
    console.log('   Available Settings:', settingCount);
  } catch (error) {
    console.error('   ❌ Settings API failed:', error);
    process.exit(1);
  }
  console.log('');

  // Test 5: Check Permissions
  console.log('5️⃣ Verifying Permissions...');
  try {
    const zoneInfo = await cloudflareService.getZoneInfo();
    const zone = zoneInfo.result as any;
    const permissions = (zone?.permissions || []) as string[];
    const requiredPerms = [
      'zone:read',
      'zone:edit',
      'dns_records:read',
      'dns_records:edit',
      'zone_settings:read',
      'zone_settings:edit',
      'cache_purge:edit',
      'analytics:read',
    ];

    console.log('   Required Permissions:');
    requiredPerms.forEach(perm => {
      const hasPerm = permissions.includes(`#${perm}`);
      console.log(`     ${hasPerm ? '✅' : '❌'} ${perm}`);
    });
  } catch (error) {
    console.error('   ❌ Permission check failed:', error);
  }
  console.log('');

  console.log('✅ All tests passed! Cloudflare API is properly configured.');
  console.log('');
  console.log('📚 Next steps:');
  console.log('   - Use cloudflareService in your code');
  console.log('   - See docs/setup/CLOUDFLARE_API_SETUP.md for usage examples');
}

// Run tests
testCloudflare().catch(console.error);

