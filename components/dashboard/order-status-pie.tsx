"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { AlertCircle, CheckCircle2, Clock, ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderStatusPieProps {
  data?: {
    pending: number;
    preparing: number;
    ready: number;
    completed: number;
  };
}

const COLORS = {
  pending: "#f59e0b",
  preparing: "#3b82f6",
  ready: "#10b981",
  completed: "#8b5cf6",
};

export function OrderStatusPie({ data }: OrderStatusPieProps) {
  const chartData = data
    ? [
        { name: "Pending", value: data.pending, color: COLORS.pending },
        { name: "Preparing", value: data.preparing, color: COLORS.preparing },
        { name: "Ready", value: data.ready, color: COLORS.ready },
        { name: "Completed", value: data.completed, color: COLORS.completed },
      ].filter((item) => item.value > 0)
    : [
        { name: "Pending", value: 5, color: COLORS.pending },
        { name: "Preparing", value: 8, color: COLORS.preparing },
        { name: "Ready", value: 3, color: COLORS.ready },
        { name: "Completed", value: 24, color: COLORS.completed },
      ];

  return (
    <Card className="glass border-white/20 shadow-modern">
      <CardHeader className="bg-gradient-to-r from-purple-50/50 to-transparent border-b border-white/10">
        <CardTitle className="text-lg font-bold">Order Status</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">Current distribution</p>
      </CardHeader>
      <CardContent className="pt-6">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {chartData.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 p-2 rounded-lg bg-gray-50/50"
            >
              <div
                className={cn(
                  "w-3 h-3 rounded-full",
                  item.name === "Pending" && "bg-amber-500",
                  item.name === "Preparing" && "bg-blue-500",
                  item.name === "Ready" && "bg-green-500",
                  item.name === "Completed" && "bg-purple-500"
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-700">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.value} orders</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

