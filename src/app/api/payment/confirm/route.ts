import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { paymentConfirmSchema } from "@/lib/validations/payment";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // 파라미터 검증 (금액↔크레딧 매핑 포함)
  const parsed = paymentConfirmSchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.redirect(new URL("/pricing?error=invalid_params", request.url));
  }

  // Toss Payments 결제 승인
  const confirmRes = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.TOSS_SECRET_KEY}:`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      paymentKey: parsed.data.paymentKey,
      orderId: parsed.data.orderId,
      amount: parsed.data.amount,
    }),
  });

  if (!confirmRes.ok) {
    return NextResponse.redirect(new URL("/pricing?error=confirm_failed", request.url));
  }

  // 크레딧 추가 (atomic RPC)
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const { error: rpcError } = await supabase.rpc("add_credits", {
    p_user_id: user.id,
    p_amount: parsed.data.credits,
  });

  if (rpcError) {
    return NextResponse.redirect(new URL("/pricing?error=credit_update_failed", request.url));
  }

  // 결제 기록 저장
  await supabase.from("payments").insert({
    user_id: user.id,
    type: "one_time",
    amount: parsed.data.amount,
    status: "completed",
    toss_payment_key: parsed.data.paymentKey,
  });

  return NextResponse.redirect(new URL("/dashboard?payment=success", request.url));
}
