"use client";

import { useQuery } from "@tanstack/react-query";
import { getOrderPayments } from "@/lib/api/payments";
import { PaymentStatus } from "./payment-status";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface PaymentHistoryProps {
  orderId: string;
}

export function PaymentHistory({ orderId }: PaymentHistoryProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["payments", orderId],
    queryFn: () => getOrderPayments(orderId),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !data || data.payments.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No payment history found.
          </p>
        </CardContent>
      </Card>
    );
  }

  const payments = data.payments;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Transaction ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment: any) => (
              <TableRow key={payment.id}>
                <TableCell>
                  {format(new Date(payment.createdAt), "MMM dd, yyyy HH:mm")}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {payment.method.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">
                  ₹{payment.amount.toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      payment.status === "COMPLETED"
                        ? "default"
                        : payment.status === "FAILED"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {payment.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {payment.transactionId
                    ? `${payment.transactionId.slice(0, 8)}...`
                    : "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

