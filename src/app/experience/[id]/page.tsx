import { createClient } from "@/lib/supabase/server";
import { ExperienceCardForm } from "@/components/experience/experience-card-form";
import { notFound } from "next/navigation";

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: card } = await supabase
    .from("experience_cards")
    .select("*")
    .eq("id", id)
    .single();

  if (!card) notFound();

  return <ExperienceCardForm initialData={card} />;
}
