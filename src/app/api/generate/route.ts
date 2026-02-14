import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { buildPrompt } from "@/prompts/builder";
import { generateCoverLetter } from "@/lib/gemini";
import { generateRequestSchema } from "@/lib/validations/generate";
import type { ExperienceCard } from "@/lib/types/database";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });
  }

  // 경험카드 조회 (소유권 필터 추가)
  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .in("id", parsed.data.experienceCardIds)
    .eq("user_id", user.id);

  if (!cards || cards.length === 0) {
    return NextResponse.json({ error: "경험카드를 선택해주세요." }, { status: 400 });
  }

  // coverLetterId 소유권 확인
  if (parsed.data.coverLetterId) {
    const { data: coverLetter } = await supabase
      .from("cover_letters")
      .select("id")
      .eq("id", parsed.data.coverLetterId)
      .eq("user_id", user.id)
      .single();

    if (!coverLetter) {
      return NextResponse.json({ error: "자소서를 찾을 수 없습니다." }, { status: 404 });
    }
  }

  // 크레딧 차감 (atomic RPC)
  const { data: newCredits, error: creditError } = await supabase.rpc("use_credit", { p_user_id: user.id });
  if (creditError) {
    return NextResponse.json({ error: "크레딧이 부족합니다." }, { status: 402 });
  }

  // 프롬프트 빌드
  const { systemPrompt, userPrompt } = buildPrompt({
    companyName: parsed.data.companyName,
    position: parsed.data.position,
    question: parsed.data.question,
    experienceCards: cards as ExperienceCard[],
    maxLength: parsed.data.maxLength,
  });

  // AI 생성
  let generatedContent: string;
  try {
    generatedContent = await generateCoverLetter(systemPrompt, userPrompt);
  } catch {
    // AI 실패 시 크레딧 환불
    await supabase.rpc("add_credits", { p_user_id: user.id, p_amount: 1 });
    return NextResponse.json({ error: "AI 생성에 실패했습니다. 크레딧이 환불되었습니다." }, { status: 500 });
  }

  // 자소서 항목 저장
  if (parsed.data.coverLetterId && parsed.data.itemId) {
    await supabase
      .from("cover_letter_items")
      .update({
        generated_content: generatedContent,
        experience_card_ids: parsed.data.experienceCardIds,
      })
      .eq("id", parsed.data.itemId);
  }

  return NextResponse.json({
    content: generatedContent,
    remainingCredits: newCredits,
  });
}
