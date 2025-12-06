"use client";

import { CustomerAnalytics } from "@/lib/api/analytics";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface CustomerInsightsProps {
  data: CustomerAnalytics;
}

export function CustomerInsights({ data }: CustomerInsightsProps) {
  const topCustomers = data.topCustomers.slice(0, 10);
  const segmentData = [
    { segment: "VIP", count: data.segments.vip.length },
    { segment: "Regular", count: data.segments.regular.length },
    { segment: "Occasional", count: data.segments.occasional.length },
  ];

  return (
    <div className="space-y-4">
      {/* Customer Segments */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Segments</CardTitle>
          <CardDescription>Distribution by customer value</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={segmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="segment" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" name="Customers" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {data.repeatCustomers} repeat customers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Repeat Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.repeatCustomerRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Customers with multiple orders
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Average CLV</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{data.averageClv.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Customer lifetime value
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Customers */}
      <Card>
        <CardHeader>
          <CardTitle>Top Customers</CardTitle>
          <CardDescription>Highest lifetime value customers</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Total Spent</TableHead>
                <TableHead className="text-right">Avg Order</TableHead>
                <TableHead className="text-right">CLV</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCustomers.map((customer) => (
                <TableRow key={customer.userId}>
                  <TableCell className="font-medium">Customer #{customer.userId.slice(0, 8)}</TableCell>
                  <TableCell className="text-right">{customer.orderCount}</TableCell>
                  <TableCell className="text-right">₹{customer.totalSpent.toLocaleString()}</TableCell>
                  <TableCell className="text-right">₹{customer.averageOrderValue.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={customer.clv >= 5000 ? "default" : customer.clv >= 1000 ? "secondary" : "outline"}>
                      ₹{customer.clv.toLocaleString()}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

