import { createClient } from "@/lib/supabase/server";
import { CoverLetterEditor } from "@/components/generate/cover-letter-editor";
import { notFound } from "next/navigation";

export default async function CoverLetterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: coverLetter } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", id)
    .single();

  if (!coverLetter) notFound();

  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <CoverLetterEditor
      coverLetterId={coverLetter.id}
      companyName={coverLetter.company_name}
      position={coverLetter.position}
      items={coverLetter.cover_letter_items}
      experienceCards={cards ?? []}
    />
  );
}
