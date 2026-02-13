import { getUser } from "@/lib/supabase/auth";
import { redirect } from "next/navigation";
import { PaymentButton } from "@/components/payment/payment-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ credits?: string; amount?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/auth/login");

  const params = await searchParams;
  const credits = Number(params.credits) || 1;
  const amount = Number(params.amount) || 1900;

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>결제 확인</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span>상품</span>
            <span>크레딧 {credits}개</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>결제 금액</span>
            <span>{amount.toLocaleString()}원</span>
          </div>
          <PaymentButton
            amount={amount}
            credits={credits}
            userId={user.id}
            userEmail={user.email}
          />
        </CardContent>
      </Card>
    </div>
  );
}
