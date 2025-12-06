/**
 * Cloudflare DNS Management API Route
 * 
 * GET /api/admin/cloudflare/dns - Get all DNS records
 * POST /api/admin/cloudflare/dns - Create DNS record
 */

import { cloudflareService } from '@/lib/services/cloudflare.service';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/utils/auth';

// GET - List all DNS records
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
    const type = searchParams.get('type') || undefined;
    const name = searchParams.get('name') || undefined;

    const response = await cloudflareService.getDNSRecords(type, name);

    return NextResponse.json({
      success: true,
      count: Array.isArray(response.result) ? response.result.length : 0,
      records: response.result,
    });
  } catch (error) {
    console.error('Cloudflare DNS GET error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch DNS records',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// POST - Create DNS record
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { type, name, content, ttl, proxied, priority } = body;

    // Validate required fields
    if (!type || !name || !content) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['type', 'name', 'content'],
          example: {
            type: 'A',
            name: 'subdomain',
            content: '192.0.2.1',
            ttl: 3600,
            proxied: true,
          },
        },
        { status: 400 }
      );
    }

    const record = await cloudflareService.createDNSRecord({
      type,
      name,
      content,
      ttl,
      proxied,
      priority,
    });

    return NextResponse.json({
      success: true,
      message: 'DNS record created successfully',
      record: record.result,
    });
  } catch (error) {
    console.error('Cloudflare DNS POST error:', error);
    return NextResponse.json(
      {
        error: 'Failed to create DNS record',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

