"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { format, subDays } from "date-fns";
import { Package, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";

interface OrderTrendsChartProps {
  data?: Array<{
    date: string;
    orders: number;
    completed: number;
  }>;
  isLoading?: boolean;
}

function generateMockOrderData() {
  const days = [];
  const baseDate = new Date();
  // Use deterministic seed instead of Math.random()
  let seed = 67890; // Fixed seed for deterministic results
  
  function seededRandom() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }
  
  for (let i = 6; i >= 0; i--) {
    const date = subDays(baseDate, i);
    days.push({
      date: format(date, "MMM dd"),
      orders: Math.floor(seededRandom() * 40) + 15,
      completed: Math.floor(seededRandom() * 30) + 10,
    });
  }
  return days;
}

const COLORS = ["#f59e0b", "#3b82f6", "#10b981", "#8b5cf6"];

export function OrderTrendsChart({ data, isLoading }: OrderTrendsChartProps) {
  const [mounted, setMounted] = useState(false);
  const [mockData, setMockData] = useState<Array<{date: string; orders: number; completed: number}>>([]);

  // Only generate mock data on client side after mount
  useEffect(() => {
    setMounted(true);
    if (!data || data.length === 0) {
      setMockData(generateMockOrderData());
    }
  }, [data]);

  const chartData = data && data.length > 0 ? data : (mounted ? mockData : []);

  return (
    <Card className="glass border-white/20 shadow-modern">
      <CardHeader className="bg-gradient-to-r from-blue-50/50 to-transparent border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-600" />
              Order Trends
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Daily order volume</p>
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
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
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
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "8px 12px",
              }}
            />
            <Bar dataKey="orders" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            <Bar dataKey="completed" fill="#10b981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        )}
        <div className="flex items-center justify-center gap-6 mt-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-blue-500" />
            <span className="text-muted-foreground">Total Orders</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green-500" />
            <span className="text-muted-foreground">Completed</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

