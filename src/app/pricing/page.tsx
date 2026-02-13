import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const plans = [
  { name: "크레딧 1개", price: 1900, credits: 1, description: "자소서 1건 생성" },
  { name: "크레딧 5개", price: 7900, credits: 5, description: "자소서 5건 생성", popular: true },
  { name: "크레딧 10개", price: 13900, credits: 10, description: "자소서 10건 생성" },
];

export default function PricingPage() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">요금제</h1>
        <p className="text-muted-foreground mt-2">필요한 만큼만 결제하세요.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className={plan.popular ? "border-primary" : ""}>
            <CardHeader>
              {plan.popular && <p className="text-sm font-medium text-primary">인기</p>}
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-3xl font-bold">{plan.price.toLocaleString()}원</p>
              <Link href={`/payment?credits=${plan.credits}&amount=${plan.price}`}>
                <Button className="w-full">{plan.popular ? "가장 인기있는 요금제" : "구매하기"}</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
