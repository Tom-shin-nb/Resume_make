import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { updateCoverLetterSchema } from "@/lib/validations/cover-letter";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = updateCoverLetterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });
  }

  // 소유권 확인
  const { data: coverLetter } = await supabase
    .from("cover_letters")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!coverLetter) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // 자소서 항목 수정 (edited_content 저장)
  if (parsed.data.items) {
    for (const item of parsed.data.items) {
      await supabase
        .from("cover_letter_items")
        .update({ edited_content: item.edited_content })
        .eq("id", item.id);
    }
  }

  if (parsed.data.status) {
    await supabase.from("cover_letters").update({ status: parsed.data.status }).eq("id", id);
  }

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", id)
    .single();

  return NextResponse.json(data);
}
