"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ExperienceCard } from "@/lib/types/database";

interface ExperienceCardListProps {
  cards: ExperienceCard[];
}

export function ExperienceCardList({ cards }: ExperienceCardListProps) {
  const router = useRouter();

  async function handleDelete(id: string) {
    if (!confirm("이 경험카드를 삭제하시겠습니까?")) return;
    await fetch(`/api/experience/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">아직 작성한 경험카드가 없습니다.</p>
        <Button onClick={() => router.push("/experience/new")}>첫 경험카드 작성하기</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => (
        <Card key={card.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push(`/experience/${card.id}`)}>
          <CardHeader>
            <CardTitle className="text-lg">{card.title}</CardTitle>
            <div className="flex gap-2 flex-wrap">
              {card.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-2">{card.product || "성과 미입력"}</p>
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); router.push(`/experience/${card.id}`); }}>수정</Button>
              <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(card.id); }}>삭제</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
