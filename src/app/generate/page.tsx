import { createClient } from "@/lib/supabase/server";
import { GenerateForm } from "@/components/generate/generate-form";

export default async function GeneratePage() {
  const supabase = await createClient();
  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .order("created_at", { ascending: false });

  return <GenerateForm experienceCards={cards ?? []} />;
}
