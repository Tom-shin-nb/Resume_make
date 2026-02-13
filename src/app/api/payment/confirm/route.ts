import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const credits = Number(searchParams.get("credits")) || 1;

  // Toss Payments 결제 승인
  const confirmRes = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.TOSS_SECRET_KEY}:`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
  });

  if (!confirmRes.ok) {
    return NextResponse.redirect(new URL("/pricing?error=confirm_failed", request.url));
  }

  // 크레딧 추가
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("credits")
      .eq("id", user.id)
      .single();

    if (profile) {
      await supabase
        .from("users")
        .update({ credits: profile.credits + credits })
        .eq("id", user.id);

      // 결제 기록 저장
      await supabase.from("payments").insert({
        user_id: user.id,
        type: "one_time",
        amount: Number(amount),
        status: "completed",
        toss_payment_key: paymentKey,
      });
    }
  }

  return NextResponse.redirect(new URL("/dashboard?payment=success", request.url));
}
