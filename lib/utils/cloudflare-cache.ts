/**
 * Cloudflare Cache Utility Functions
 * 
 * Helper functions for common cache purging scenarios
 */

import { cloudflareService } from '@/lib/services/cloudflare.service';

/**
 * Purge cache after menu update
 */
export async function purgeMenuCache() {
  if (!cloudflareService.isConfigured()) {
    console.warn('Cloudflare not configured, skipping cache purge');
    return;
  }

  try {
    await cloudflareService.purgeCacheByTags(['menu', 'prices', 'items']);
    console.log('✅ Menu cache purged');
  } catch (error) {
    console.error('❌ Failed to purge menu cache:', error);
  }
}

/**
 * Purge cache after order update
 */
export async function purgeOrderCache() {
  if (!cloudflareService.isConfigured()) {
    return;
  }

  try {
    await cloudflareService.purgeCacheByTags(['orders', 'cart']);
    console.log('✅ Order cache purged');
  } catch (error) {
    console.error('❌ Failed to purge order cache:', error);
  }
}

/**
 * Purge cache for specific restaurant
 */
export async function purgeRestaurantCache(restaurantId: string) {
  if (!cloudflareService.isConfigured()) {
    return;
  }

  try {
    await cloudflareService.purgeCacheByTags([
      `restaurant:${restaurantId}`,
      'restaurants',
    ]);
    console.log(`✅ Restaurant ${restaurantId} cache purged`);
  } catch (error) {
    console.error('❌ Failed to purge restaurant cache:', error);
  }
}

/**
 * Purge cache for specific URLs
 */
export async function purgeURLs(urls: string[]) {
  if (!cloudflareService.isConfigured()) {
    return;
  }

  try {
    await cloudflareService.purgeCacheByURLs(urls);
    console.log(`✅ Cache purged for ${urls.length} URL(s)`);
  } catch (error) {
    console.error('❌ Failed to purge URLs:', error);
  }
}

/**
 * Purge all cache (use with caution)
 */
export async function purgeAllCache() {
  if (!cloudflareService.isConfigured()) {
    return;
  }

  try {
    await cloudflareService.purgeAllCache();
    console.log('✅ All cache purged');
  } catch (error) {
    console.error('❌ Failed to purge all cache:', error);
  }
}

