"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format, subDays } from "date-fns";
import { TrendingUp, DollarSign } from "lucide-react";
import { useState, useEffect } from "react";

interface RevenueChartProps {
  data?: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  isLoading?: boolean;
}

// Generate mock data for the last 7 days if no data provided
// Use deterministic values to prevent hydration mismatch
function generateMockData() {
  const days = [];
  const baseDate = new Date();
  // Use a seed-based approach instead of Math.random() to ensure consistency
  let seed = 12345; // Fixed seed for deterministic results
  
  function seededRandom() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }
  
  for (let i = 6; i >= 0; i--) {
    const date = subDays(baseDate, i);
    days.push({
      date: format(date, "MMM dd"),
      revenue: Math.floor(seededRandom() * 50000) + 10000,
      orders: Math.floor(seededRandom() * 50) + 10,
    });
  }
  return days;
}

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  const [mounted, setMounted] = useState(false);
  const [mockData, setMockData] = useState<Array<{date: string; revenue: number; orders: number}>>([]);

  // Only generate mock data on client side after mount
  useEffect(() => {
    setMounted(true);
    if (!data || data.length === 0) {
      setMockData(generateMockData());
    }
  }, [data]);

  const chartData = data && data.length > 0 ? data : (mounted ? mockData : []);

  return (
    <Card className="glass border-white/20 shadow-modern">
      <CardHeader className="bg-gradient-to-r from-green-50/50 to-transparent border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Revenue Trend
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
          </div>
          <div className="flex items-center gap-1 text-green-600">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-semibold">+12.5%</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {!mounted || chartData.length === 0 ? (
          <div className="h-[250px] flex items-center justify-center text-muted-foreground">
            Loading chart data...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "8px 12px",
              }}
              formatter={(value: number) => [`₹${value.toLocaleString()}`, "Revenue"]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#colorRevenue)"
            />
          </AreaChart>
        </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

