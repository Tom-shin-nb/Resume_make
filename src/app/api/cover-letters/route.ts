import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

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

  const { companyName, position, items } = await request.json();

  const { data: coverLetter, error } = await supabase
    .from("cover_letters")
    .insert({ user_id: user.id, company_name: companyName, position })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 자소서 항목 생성
  if (items?.length > 0) {
    const itemsToInsert = items.map((item: { question: string }, index: number) => ({
      cover_letter_id: coverLetter.id,
      question: item.question,
      order: index,
    }));

    await supabase.from("cover_letter_items").insert(itemsToInsert);
  }

  const { data: fullCoverLetter } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", coverLetter.id)
    .single();

  return NextResponse.json(fullCoverLetter, { status: 201 });
}
