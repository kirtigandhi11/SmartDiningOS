/**
 * Cloudflare Zone Information API Route
 * 
 * GET /api/admin/cloudflare/zone - Get zone information and analytics
 */

import { cloudflareService } from '@/lib/services/cloudflare.service';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/utils/auth';

export async function GET(request: NextRequest) {
  // Require admin authentication
  const authResult = await requireAdmin();
  if (authResult instanceof NextResponse) {
    return authResult; // Return error response
  }

  try {
    if (!cloudflareService.isConfigured()) {
      return NextResponse.json(
        { error: 'Cloudflare API not configured' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const includeAnalytics = searchParams.get('analytics') === 'true';

    // Get zone info
    const zoneInfo = await cloudflareService.getZoneInfo();
    const zone = zoneInfo.result as any;

    const response: any = {
      success: true,
      zone: {
        id: zone?.id,
        name: zone?.name,
        status: zone?.status,
        plan: zone?.plan?.name,
        created: zone?.created_on,
        modified: zone?.modified_on,
        nameServers: zone?.name_servers,
      },
    };

    // Optionally include analytics
    if (includeAnalytics) {
      try {
        const analytics = await cloudflareService.getZoneAnalytics();
        response.analytics = analytics.result;
      } catch (error) {
        console.warn('Failed to fetch analytics:', error);
        response.analytics = null;
      }
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Cloudflare zone GET error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch zone information',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

