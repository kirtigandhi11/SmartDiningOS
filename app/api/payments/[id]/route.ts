import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { paymentService } from "@/lib/services/payment/payment.service";

/**
 * GET /api/payments/[id]
 * Get payment details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payment = await paymentService.getPayment(params.id);

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(payment);
  } catch (error: any) {
    console.error("Error fetching payment:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch payment" },
      { status: 500 }
    );
  }
}

