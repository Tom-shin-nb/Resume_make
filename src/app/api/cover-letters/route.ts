import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { createCoverLetterSchema } from "@/lib/validations/cover-letter";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = createCoverLetterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });
  }

  const { data: coverLetter, error } = await supabase
    .from("cover_letters")
    .insert({ user_id: user.id, company_name: parsed.data.companyName, position: parsed.data.position })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 자소서 항목 생성
  const itemsToInsert = parsed.data.items.map((item, index) => ({
    cover_letter_id: coverLetter.id,
    question: item.question,
    order: index,
  }));

  await supabase.from("cover_letter_items").insert(itemsToInsert);

  const { data: fullCoverLetter } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", coverLetter.id)
    .single();

  return NextResponse.json(fullCoverLetter, { status: 201 });
}
