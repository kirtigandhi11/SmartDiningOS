/**
 * Cloudflare API Service
 * 
 * Provides utilities for interacting with Cloudflare API
 * for DNS management, caching, analytics, and more.
 * 
 * Documentation: https://developers.cloudflare.com/api/
 */

interface CloudflareConfig {
  apiToken: string;
  zoneId: string;
  accountId: string;
}

interface DNSRecord {
  type: string;
  name: string;
  content: string;
  ttl?: number;
  proxied?: boolean;
  priority?: number;
}

interface CloudflareResponse<T> {
  success: boolean;
  result: T;
  errors?: Array<{ code: number; message: string }>;
  messages?: string[];
}

class CloudflareService {
  private config: CloudflareConfig;
  private baseURL = 'https://api.cloudflare.com/client/v4';

  constructor() {
    this.config = {
      apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
      zoneId: process.env.CLOUDFLARE_ZONE_ID || '',
      accountId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
    };

    if (!this.config.apiToken || !this.config.zoneId) {
      console.warn('⚠️ Cloudflare API credentials not configured');
    }
  }

  /**
   * Make authenticated request to Cloudflare API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<CloudflareResponse<T>> {
    if (!this.config.apiToken) {
      throw new Error('Cloudflare API token not configured');
    }

    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.apiToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        `Cloudflare API error: ${response.status} ${response.statusText} - ${JSON.stringify(error)}`
      );
    }

    return response.json();
  }

  /**
   * Get DNS records for the zone
   */
  async getDNSRecords(type?: string, name?: string) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (name) params.append('name', name);

    const query = params.toString();
    const endpoint = `/zones/${this.config.zoneId}/dns_records${query ? `?${query}` : ''}`;

    return this.request<DNSRecord[]>(endpoint);
  }

  /**
   * Create a new DNS record
   */
  async createDNSRecord(record: DNSRecord) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/dns_records`;
    return this.request<DNSRecord>(endpoint, {
      method: 'POST',
      body: JSON.stringify(record),
    });
  }

  /**
   * Update an existing DNS record
   */
  async updateDNSRecord(recordId: string, record: Partial<DNSRecord>) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/dns_records/${recordId}`;
    return this.request<DNSRecord>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(record),
    });
  }

  /**
   * Delete a DNS record
   */
  async deleteDNSRecord(recordId: string) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/dns_records/${recordId}`;
    return this.request<{ id: string }>(endpoint, {
      method: 'DELETE',
    });
  }

  /**
   * Purge cache for the entire zone
   */
  async purgeAllCache() {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/purge_cache`;
    return this.request<{ id: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ purge_everything: true }),
    });
  }

  /**
   * Purge cache for specific URLs
   */
  async purgeCacheByURLs(urls: string[]) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/purge_cache`;
    return this.request<{ id: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ files: urls }),
    });
  }

  /**
   * Purge cache by tags
   */
  async purgeCacheByTags(tags: string[]) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/purge_cache`;
    return this.request<{ id: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ tags }),
    });
  }

  /**
   * Get zone analytics
   */
  async getZoneAnalytics(startDate?: string, endDate?: string) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const params = new URLSearchParams();
    if (startDate) params.append('since', startDate);
    if (endDate) params.append('until', endDate);

    const query = params.toString();
    const endpoint = `/zones/${this.config.zoneId}/analytics/dashboard${query ? `?${query}` : ''}`;

    return this.request(endpoint);
  }

  /**
   * Get zone settings
   */
  async getZoneSettings() {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/settings`;
    return this.request(endpoint);
  }

  /**
   * Update zone setting
   */
  async updateZoneSetting(setting: string, value: any) {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}/settings/${setting}`;
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    });
  }

  /**
   * Get zone information
   */
  async getZoneInfo() {
    if (!this.config.zoneId) {
      throw new Error('Cloudflare Zone ID not configured');
    }

    const endpoint = `/zones/${this.config.zoneId}`;
    return this.request(endpoint);
  }

  /**
   * Check if Cloudflare is properly configured
   */
  isConfigured(): boolean {
    return !!(
      this.config.apiToken &&
      this.config.zoneId &&
      this.config.accountId
    );
  }

  /**
   * Get current configuration (without sensitive data)
   */
  getConfig() {
    return {
      zoneId: this.config.zoneId,
      accountId: this.config.accountId,
      configured: this.isConfigured(),
    };
  }
}

// Export singleton instance
export const cloudflareService = new CloudflareService();

// Export class for testing
export { CloudflareService };

