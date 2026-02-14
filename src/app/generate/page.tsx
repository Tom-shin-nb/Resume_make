import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { GenerateForm } from "@/components/generate/generate-form";

export default async function GeneratePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <GenerateForm experienceCards={cards ?? []} />;
}
