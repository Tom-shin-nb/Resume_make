import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ExperienceCardList } from "@/components/experience/experience-card-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ExperiencePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">경험카드</h1>
        <Link href="/experience/new">
          <Button>새 경험카드 작성</Button>
        </Link>
      </div>
      <ExperienceCardList cards={cards ?? []} />
    </div>
  );
}
