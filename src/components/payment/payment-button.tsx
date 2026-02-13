"use client";

import { Button } from "@/components/ui/button";

interface PaymentButtonProps {
  amount: number;
  credits: number;
  userId: string;
  userEmail: string;
}

export function PaymentButton({ amount, credits, userId, userEmail }: PaymentButtonProps) {
  async function handlePayment() {
    // Toss Payments SDK 로드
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
  }

  return (
    <Button onClick={handlePayment} size="lg" className="w-full">
      {amount.toLocaleString()}원 결제하기
    </Button>
  );
}
