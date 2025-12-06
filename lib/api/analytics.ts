/**
 * Analytics API Client
 */

export interface RevenueData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueGrowth: number;
  dailyRevenue: Array<{ date: string; revenue: number; orders: number }>;
  paymentMethodBreakdown: Record<string, number>;
  revenueByPeriod?: Array<{ period: string; revenue: number }>;
}

export interface OrderAnalytics {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  cancellationRate: number;
  completionRate: number;
  dailyOrderVolume: Array<{ date: string; count: number }>;
  orderStatusCount: Record<string, number>;
  orderValueDistribution: Array<{ range: string; count: number }>;
  peakHours: Array<{ hour: number; count: number }>;
  tableTurnover?: Array<{
    tableNumber: string;
    count: number;
    totalRevenue: number;
    avgOrderValue: number;
  }>;
}

export interface MenuPerformance {
  menuItems: Array<{
    id: string;
    name: string;
    category: string;
    totalQuantity: number;
    totalRevenue: number;
    orderCount: number;
    averageQuantity: number;
    popularity: number;
  }>;
  categoryStats: Record<
    string,
    { revenue: number; quantity: number; items: number }
  >;
  topSellingItems: Array<any>;
  totalItemsSold: number;
  totalRevenue: number;
  profitability?: Array<{
    id: string;
    name: string;
    price: number;
    totalRevenue: number;
    totalCost: number;
    profit: number;
    profitMargin: number;
    quantitySold: number;
  }>;
}

export interface CustomerAnalytics {
  totalCustomers: number;
  repeatCustomers: number;
  repeatCustomerRate: number;
  customerInsights: Array<{
    userId: string;
    orderCount: number;
    totalSpent: number;
    averageOrderValue: number;
    clv: number;
    lastOrder: Date;
  }>;
  topCustomers: Array<any>;
  segments: {
    vip: Array<any>;
    regular: Array<any>;
    occasional: Array<any>;
  };
  averageClv: number;
  frequencyDistribution?: Array<{ frequency: number; customerCount: number }>;
}

export interface DashboardAnalytics {
  period: {
    startDate: string;
    endDate: string;
    days: number;
  };
  revenue: RevenueData;
  orders: OrderAnalytics;
  menu: MenuPerformance;
  customers: CustomerAnalytics;
}

/**
 * Fetch dashboard analytics
 */
export async function fetchDashboardAnalytics(
  restaurantId?: string,
  days = 30
): Promise<DashboardAnalytics> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  params.append("days", days.toString());

  const response = await fetch(`/api/analytics/dashboard?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch dashboard analytics");
  }
  return response.json();
}

/**
 * Fetch revenue analytics
 */
export async function fetchRevenueAnalytics(
  restaurantId?: string,
  startDate?: Date,
  endDate?: Date,
  period: "hour" | "day" | "week" | "month" = "day"
): Promise<RevenueData> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (startDate) params.append("startDate", startDate.toISOString());
  if (endDate) params.append("endDate", endDate.toISOString());
  params.append("period", period);

  const response = await fetch(`/api/analytics/revenue?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch revenue analytics");
  }
  return response.json();
}

/**
 * Fetch order analytics
 */
export async function fetchOrderAnalytics(
  restaurantId?: string,
  startDate?: Date,
  endDate?: Date
): Promise<OrderAnalytics> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (startDate) params.append("startDate", startDate.toISOString());
  if (endDate) params.append("endDate", endDate.toISOString());

  const response = await fetch(`/api/analytics/orders?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch order analytics");
  }
  return response.json();
}

/**
 * Fetch menu performance analytics
 */
export async function fetchMenuAnalytics(
  restaurantId?: string,
  startDate?: Date,
  endDate?: Date,
  includeProfitability = false
): Promise<MenuPerformance> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (startDate) params.append("startDate", startDate.toISOString());
  if (endDate) params.append("endDate", endDate.toISOString());
  if (includeProfitability) params.append("profitability", "true");

  const response = await fetch(`/api/analytics/menu?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch menu analytics");
  }
  return response.json();
}

/**
 * Fetch customer analytics
 */
export async function fetchCustomerAnalytics(
  restaurantId?: string,
  startDate?: Date,
  endDate?: Date
): Promise<CustomerAnalytics> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (startDate) params.append("startDate", startDate.toISOString());
  if (endDate) params.append("endDate", endDate.toISOString());

  const response = await fetch(`/api/analytics/customers?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch customer analytics");
  }
  return response.json();
}

