import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", id)
    .single();

  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const body = await request.json();

  // 자소서 항목 수정 (edited_content 저장)
  if (body.items) {
    for (const item of body.items) {
      await supabase
        .from("cover_letter_items")
        .update({ edited_content: item.edited_content })
        .eq("id", item.id);
    }
  }

  if (body.status) {
    await supabase.from("cover_letters").update({ status: body.status }).eq("id", id);
  }

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", id)
    .single();

  return NextResponse.json(data);
}
