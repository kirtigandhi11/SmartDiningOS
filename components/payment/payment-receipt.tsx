"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface PaymentReceiptProps {
  payment: {
    id: string;
    amount: number;
    method: string;
    status: string;
    transactionId?: string | null;
    createdAt: Date;
    order?: {
      orderNumber: string;
      items?: Array<{
        menuItem: { name: string };
        quantity: number;
        price: number;
      }>;
    };
  };
}

export function PaymentReceipt({ payment }: PaymentReceiptProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const receiptContent = `
PAYMENT RECEIPT
================

Order Number: ${payment.order?.orderNumber || "N/A"}
Payment ID: ${payment.id}
Transaction ID: ${payment.transactionId || "N/A"}

Date: ${format(new Date(payment.createdAt), "MMMM dd, yyyy HH:mm")}
Payment Method: ${payment.method.replace(/_/g, " ")}
Status: ${payment.status}

Amount: ₹${payment.amount.toFixed(2)}

${payment.order?.items
  ?.map(
    (item) =>
      `${item.menuItem.name} x${item.quantity} - ₹${(item.price * item.quantity).toFixed(2)}`
  )
  .join("\n") || ""}

Total: ₹${payment.amount.toFixed(2)}

Thank you for your payment!
    `.trim();

    const blob = new Blob([receiptContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `payment-receipt-${payment.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="print:shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Payment Receipt</CardTitle>
          <div className="flex gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Order Number</p>
            <p className="font-semibold">{payment.order?.orderNumber || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Payment ID</p>
            <p className="font-mono text-sm">{payment.id}</p>
          </div>
        </div>

        {payment.transactionId && (
          <div>
            <p className="text-sm text-muted-foreground">Transaction ID</p>
            <p className="font-mono text-sm">{payment.transactionId}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Date</p>
            <p>{format(new Date(payment.createdAt), "MMM dd, yyyy HH:mm")}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Payment Method</p>
            <Badge variant="outline">{payment.method.replace(/_/g, " ")}</Badge>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Total Amount</span>
            <span className="text-2xl font-bold">₹{payment.amount.toFixed(2)}</span>
          </div>
        </div>

        <div className="pt-4 border-t">
          <Badge
            variant={
              payment.status === "COMPLETED"
                ? "default"
                : payment.status === "FAILED"
                ? "destructive"
                : "secondary"
            }
            className="text-sm"
          >
            {payment.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

