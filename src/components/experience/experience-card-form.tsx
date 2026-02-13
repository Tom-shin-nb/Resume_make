"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ExperienceCard } from "@/lib/types/database";

interface ExperienceCardFormProps {
  initialData?: ExperienceCard;
}

export function ExperienceCardForm({ initialData }: ExperienceCardFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = !!initialData;

  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    customer_primary: initialData?.customer_primary ?? "",
    customer_secondary: initialData?.customer_secondary ?? "",
    customer_tertiary: initialData?.customer_tertiary ?? "",
    company: initialData?.company ?? "",
    competition: initialData?.competition ?? "",
    product: initialData?.product ?? "",
    place: initialData?.place ?? "",
    price: initialData?.price ?? "",
    promotion: initialData?.promotion ?? "",
    tags: initialData?.tags?.join(", ") ?? "",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };

    const url = isEdit ? `/api/experience/${initialData.id}` : "/api/experience";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      router.push("/experience");
      router.refresh();
    } else {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "경험카드 수정" : "새 경험카드 작성"}</CardTitle>
          <CardDescription>3C4P 프레임워크를 기반으로 경험을 구조화하세요.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">경험 제목</Label>
            <Input id="title" value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="예: 마케팅 캠페인 기획 프로젝트" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">태그 (쉼표로 구분)</Label>
            <Input id="tags" value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="예: 리더십, 협업, 문제해결" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3C - 상황 분석</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer_primary">Customer - 1차 고객 (돈을 지불하는 사람)</Label>
            <Textarea id="customer_primary" value={form.customer_primary} onChange={(e) => update("customer_primary", e.target.value)} placeholder="만족시켜야 했던 핵심 대상은 누구인가요?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_secondary">Customer - 2차 고객 (협력 부서/팀)</Label>
            <Textarea id="customer_secondary" value={form.customer_secondary} onChange={(e) => update("customer_secondary", e.target.value)} placeholder="협력해야 했던 부서나 팀은?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_tertiary">Customer - 3차 고객 (상사/동료)</Label>
            <Textarea id="customer_tertiary" value={form.customer_tertiary} onChange={(e) => update("customer_tertiary", e.target.value)} placeholder="함께 일했던 상사, 교수님, 동료는?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="company">Company - 당시 상황/목표/문제점</Label>
            <Textarea id="company" value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="당시 팀의 목표, 문제점, 기회 상황은?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="competition">Competition - 경쟁 분석/차별화</Label>
            <Textarea id="competition" value={form.competition} onChange={(e) => update("competition", e.target.value)} placeholder="경쟁사 분석이나 새로운 방법을 찾은 내용은?" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>4P - 실행과 성과</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product">Product - 성과/결과물</Label>
            <Textarea id="product" value={form.product} onChange={(e) => update("product", e.target.value)} placeholder="어떤 성과나 결과물을 만들었나요?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="place">Place - 문제 해결 포인트</Label>
            <Textarea id="place" value={form.place} onChange={(e) => update("place", e.target.value)} placeholder="성과를 내기 위해 찾은 핵심 해결 포인트는?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="price">Price - 효율성 개선</Label>
            <Textarea id="price" value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="비용 절감, 시간 단축 등 효율성 개선 내용은?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="promotion">Promotion - 설득/소통 과정</Label>
            <Textarea id="promotion" value={form.promotion} onChange={(e) => update("promotion", e.target.value)} placeholder="설득하거나 의사소통했던 과정은?" />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>취소</Button>
        <Button type="submit" disabled={loading}>
          {loading ? "저장 중..." : isEdit ? "수정 완료" : "경험카드 저장"}
        </Button>
      </div>
    </form>
  );
}
