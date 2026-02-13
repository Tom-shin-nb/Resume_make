import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="space-y-16 py-8">
      {/* Hero */}
      <section className="text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          3C4P 프레임워크로<br />논리적인 자소서를 만드세요
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          경험카드에 경험을 구조화하면, AI가 항목별 맞춤 자소서 초안을 생성합니다.
          형용사 없이, 논리적으로, 경험에 기반하여.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg">무료로 시작하기</Button>
          </Link>
          <Link href="/pricing">
            <Button size="lg" variant="outline">요금제 보기</Button>
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">가입 즉시 무료 크레딧 3개 제공</p>
      </section>

      {/* 사용법 */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">3단계로 완성하는 자소서</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>1. 경험카드 작성</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                3C4P 프레임워크로 경험을 구조화하세요. Customer, Company, Competition + Product, Place, Price, Promotion
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>2. 자소서 항목 입력</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                지원 회사, 직무, 자소서 질문을 입력하고 사용할 경험카드를 선택하세요.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>3. AI 초안 생성</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                AI가 What-Why-How 프레임으로 논리적인 자소서를 생성합니다. 직접 수정도 가능합니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 3C4P 설명 */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">3C4P 프레임워크란?</h2>
        <div className="grid gap-4 md:grid-cols-2 max-w-4xl mx-auto">
          <Card>
            <CardHeader><CardTitle>3C</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Customer</strong> - 만족시켜야 했던 고객 (1차/2차/3차)</p>
              <p><strong>Company</strong> - 당시 상황, 목표, 문제점</p>
              <p><strong>Competition</strong> - 경쟁 분석, 차별화 방법</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>4P</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Product</strong> - 성과와 결과물</p>
              <p><strong>Place</strong> - 문제 해결 포인트</p>
              <p><strong>Price</strong> - 효율성 개선 (비용/시간 절감)</p>
              <p><strong>Promotion</strong> - 설득과 소통 과정</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center space-y-4">
        <h2 className="text-3xl font-bold">지금 바로 시작하세요</h2>
        <p className="text-muted-foreground">무료 크레딧 3개로 자소서 AI를 체험해보세요.</p>
        <Link href="/auth/signup">
          <Button size="lg">무료로 시작하기</Button>
        </Link>
      </section>
    </div>
  );
}
