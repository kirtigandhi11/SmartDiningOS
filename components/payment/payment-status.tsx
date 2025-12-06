"use client";

import { PaymentStatus as PaymentStatusEnum } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, RefreshCw, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentStatusProps {
  status: PaymentStatusEnum;
  amount: number;
  method: string;
  transactionId?: string | null;
  createdAt: Date;
  className?: string;
}

const statusConfig: Record<
  PaymentStatusEnum,
  { label: string; icon: React.ComponentType<{ className?: string }>; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: {
    label: "Pending",
    icon: Clock,
    variant: "outline",
  },
  PROCESSING: {
    label: "Processing",
    icon: RefreshCw,
    variant: "secondary",
  },
  COMPLETED: {
    label: "Completed",
    icon: CheckCircle2,
    variant: "default",
  },
  FAILED: {
    label: "Failed",
    icon: XCircle,
    variant: "destructive",
  },
  REFUNDED: {
    label: "Refunded",
    icon: AlertCircle,
    variant: "secondary",
  },
};

export function PaymentStatus({
  status,
  amount,
  method,
  transactionId,
  createdAt,
  className,
}: PaymentStatusProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Payment Status</span>
          <Badge variant={config.variant} className="flex items-center gap-1">
            <Icon className="h-3 w-3" />
            {config.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Amount</span>
          <span className="text-xl font-bold">₹{amount.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Method</span>
          <span className="font-medium">{method.replace(/_/g, " ")}</span>
        </div>

        {transactionId && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Transaction ID</span>
            <span className="font-mono text-sm">{transactionId.slice(0, 12)}...</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Date</span>
          <span className="text-sm">
            {new Date(createdAt).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

