/**
 * Cloudflare Cache Purge API Route
 * 
 * POST /api/admin/cloudflare/purge
 * 
 * Purge Cloudflare cache by URLs, tags, or everything
 */

import { cloudflareService } from '@/lib/services/cloudflare.service';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/utils/auth';

export async function POST(request: NextRequest) {
  // Require admin authentication
  const authResult = await requireAdmin();
  if (authResult instanceof NextResponse) {
    return authResult; // Return error response
  }

  try {
    // Check if Cloudflare is configured
    if (!cloudflareService.isConfigured()) {
      return NextResponse.json(
        { error: 'Cloudflare API not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { urls, tags, purgeAll } = body;

    let result;

    if (purgeAll) {
      // Purge entire cache
      result = await cloudflareService.purgeAllCache();
      return NextResponse.json({
        success: true,
        message: 'All cache purged successfully',
        result,
      });
    } else if (urls && Array.isArray(urls) && urls.length > 0) {
      // Purge specific URLs
      result = await cloudflareService.purgeCacheByURLs(urls);
      return NextResponse.json({
        success: true,
        message: `Cache purged for ${urls.length} URL(s)`,
        result,
      });
    } else if (tags && Array.isArray(tags) && tags.length > 0) {
      // Purge by cache tags
      result = await cloudflareService.purgeCacheByTags(tags);
      return NextResponse.json({
        success: true,
        message: `Cache purged for tags: ${tags.join(', ')}`,
        result,
      });
    } else {
      return NextResponse.json(
        {
          error: 'Invalid request. Provide either purgeAll, urls, or tags',
          example: {
            purgeAll: true,
            // OR
            urls: ['https://smartdiningos.com/menu'],
            // OR
            tags: ['menu', 'prices'],
          },
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Cloudflare purge error:', error);
    return NextResponse.json(
      {
        error: 'Failed to purge cache',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

