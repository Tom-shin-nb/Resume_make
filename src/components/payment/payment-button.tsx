"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PaymentButtonProps {
  amount: number;
  credits: number;
  userId: string;
  userEmail: string;
}

export function PaymentButton({ amount, credits, userId, userEmail }: PaymentButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handlePayment() {
    setLoading(true);
    try {
      const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!);
      const payment = tossPayments.payment({ customerKey: userId });

      const orderId = `order_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: amount },
        orderId,
        orderName: `자소서AI 크레딧 ${credits}개`,
        customerEmail: userEmail,
        successUrl: `${window.location.origin}/api/payment/confirm?credits=${credits}`,
        failUrl: `${window.location.origin}/pricing?error=payment_failed`,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes("USER_CANCEL")) {
        return;
      }
      toast.error("결제 처리 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handlePayment} size="lg" className="w-full" disabled={loading}>
      {loading ? "결제 준비 중..." : `${amount.toLocaleString()}원 결제하기`}
    </Button>
  );
}
