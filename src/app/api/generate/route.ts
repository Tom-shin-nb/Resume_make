import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { buildPrompt } from "@/prompts/builder";
import { generateCoverLetter } from "@/lib/gemini";
import type { ExperienceCard } from "@/lib/types/database";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // 크레딧 확인
  const { data: profile } = await supabase
    .from("users")
    .select("credits")
    .eq("id", user.id)
    .single();

  if (!profile || profile.credits <= 0) {
    return NextResponse.json({ error: "크레딧이 부족합니다." }, { status: 402 });
  }

  const body = await request.json();
  const { companyName, position, question, experienceCardIds, maxLength, coverLetterId, itemId } = body;

  // 경험카드 조회
  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .in("id", experienceCardIds);

  if (!cards || cards.length === 0) {
    return NextResponse.json({ error: "경험카드를 선택해주세요." }, { status: 400 });
  }

  // 프롬프트 빌드
  const { systemPrompt, userPrompt } = buildPrompt({
    companyName,
    position,
    question,
    experienceCards: cards as ExperienceCard[],
    maxLength,
  });

  // AI 생성
  let generatedContent: string;
  try {
    generatedContent = await generateCoverLetter(systemPrompt, userPrompt);
  } catch {
    return NextResponse.json({ error: "AI 생성에 실패했습니다." }, { status: 500 });
  }

  // 크레딧 차감 (성공 시에만)
  await supabase
    .from("users")
    .update({ credits: profile.credits - 1 })
    .eq("id", user.id);

  // 자소서 항목 저장
  if (coverLetterId && itemId) {
    await supabase
      .from("cover_letter_items")
      .update({
        generated_content: generatedContent,
        experience_card_ids: experienceCardIds,
      })
      .eq("id", itemId);
  }

  return NextResponse.json({
    content: generatedContent,
    remainingCredits: profile.credits - 1,
  });
}
