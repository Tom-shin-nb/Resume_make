"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExperienceCard } from "@/lib/types/database";

interface GenerateFormProps {
  experienceCards: ExperienceCard[];
}

export function GenerateForm({ experienceCards }: GenerateFormProps) {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("");
  const [items, setItems] = useState([{ question: "" }]);
  const [loading, setLoading] = useState(false);

  function addItem() {
    setItems([...items, { question: "" }]);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function updateItem(index: number, question: string) {
    const updated = [...items];
    updated[index] = { question };
    setItems(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/cover-letters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, position, items }),
    });

    if (res.ok) {
      const data = await res.json();
      router.push(`/generate/${data.id}`);
    } else {
      const err = await res.json().catch(() => null);
      toast.error(err?.error || "자소서 생성에 실패했습니다.");
      setLoading(false);
      return;
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>자소서 생성</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company">지원 회사</Label>
            <Input id="company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="예: 삼성전자" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">지원 직무</Label>
            <Input id="position" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="예: 마케팅" required />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>자소서 항목</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={item.question}
                onChange={(e) => updateItem(index, e.target.value)}
                placeholder={`항목 ${index + 1}: 예) 지원동기를 작성해주세요`}
                required
              />
              {items.length > 1 && (
                <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(index)}>삭제</Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addItem}>항목 추가</Button>
        </CardContent>
      </Card>

      {experienceCards.length === 0 && (
        <p className="text-sm text-muted-foreground text-center">
          경험카드를 먼저 작성해주세요. <Link href="/experience/new" className="text-primary underline">경험카드 작성하기</Link>
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loading || experienceCards.length === 0}>
        {loading ? "생성 중..." : "자소서 생성 시작"}
      </Button>
    </form>
  );
}
