"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { ExperienceCard, CoverLetterItem } from "@/lib/types/database";

interface CoverLetterEditorProps {
  coverLetterId: string;
  companyName: string;
  position: string;
  items: CoverLetterItem[];
  experienceCards: ExperienceCard[];
}

export function CoverLetterEditor({
  coverLetterId,
  companyName,
  position,
  items: initialItems,
  experienceCards,
}: CoverLetterEditorProps) {
  const [items, setItems] = useState(initialItems);
  const [selectedCards, setSelectedCards] = useState<Record<string, string[]>>({});
  const [generatingItemId, setGeneratingItemId] = useState<string | null>(null);

  function toggleCard(itemId: string, cardId: string) {
    setSelectedCards((prev) => {
      const current = prev[itemId] ?? [];
      return {
        ...prev,
        [itemId]: current.includes(cardId)
          ? current.filter((id) => id !== cardId)
          : [...current, cardId],
      };
    });
  }

  async function handleGenerate(item: CoverLetterItem) {
    const cardIds = selectedCards[item.id];
    if (!cardIds?.length) {
      toast.error("경험카드를 선택해주세요.");
      return;
    }

    setGeneratingItemId(item.id);

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName,
        position,
        question: item.question,
        experienceCardIds: cardIds,
        coverLetterId,
        itemId: item.id,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, generated_content: data.content } : i
        )
      );
    } else {
      const err = await res.json();
      toast.error(err.error || "생성에 실패했습니다.");
    }

    setGeneratingItemId(null);
  }

  function updateEditedContent(itemId: string, content: string) {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, edited_content: content } : i))
    );
  }

  async function handleSave() {
    const res = await fetch(`/api/cover-letters/${coverLetterId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          id: i.id,
          edited_content: i.edited_content || i.generated_content,
        })),
        status: "completed",
      }),
    });

    if (res.ok) {
      toast.success("저장되었습니다.");
    } else {
      toast.error("저장에 실패했습니다.");
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">{companyName} - {position}</h1>
      </div>

      {items
        .sort((a, b) => a.order - b.order)
        .map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="text-lg">{item.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 경험카드 선택 */}
              <div>
                <p className="text-sm font-medium mb-2">경험카드 선택:</p>
                <div className="flex flex-wrap gap-2">
                  {experienceCards.map((card) => (
                    <Badge
                      key={card.id}
                      variant={(selectedCards[item.id] ?? []).includes(card.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleCard(item.id, card.id)}
                    >
                      {card.title}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => handleGenerate(item)}
                disabled={generatingItemId === item.id}
                size="sm"
              >
                {generatingItemId === item.id ? "생성 중..." : "AI 초안 생성"}
              </Button>

              {/* 생성된 내용 표시 및 편집 */}
              {item.generated_content && (
                <>
                  <Separator />
                  <Textarea
                    value={item.edited_content || item.generated_content}
                    onChange={(e) => updateEditedContent(item.id, e.target.value)}
                    rows={12}
                    className="min-h-[200px]"
                  />
                </>
              )}
            </CardContent>
          </Card>
        ))}

      <Button onClick={handleSave} className="w-full" size="lg">
        자소서 저장
      </Button>
    </div>
  );
}
