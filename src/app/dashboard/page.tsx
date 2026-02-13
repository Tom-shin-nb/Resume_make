import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/auth/login");

  const supabase = await createClient();

  const { data: coverLetters } = await supabase
    .from("cover_letters")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: experienceCards } = await supabase
    .from("experience_cards")
    .select("id")
    .eq("user_id", user.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">안녕하세요, {user.name || "사용자"}님</h1>
        <p className="text-muted-foreground">남은 크레딧: {user.credits}개</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">크레딧</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{user.credits}</p>
            <Link href="/pricing"><Button variant="link" className="p-0 mt-2">충전하기</Button></Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">경험카드</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{experienceCards?.length ?? 0}</p>
            <Link href="/experience"><Button variant="link" className="p-0 mt-2">관리하기</Button></Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">자소서</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{coverLetters?.length ?? 0}</p>
            <Link href="/generate"><Button variant="link" className="p-0 mt-2">새로 만들기</Button></Link>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">내 자소서</h2>
        {coverLetters && coverLetters.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {coverLetters.map((cl) => (
              <Link key={cl.id} href={`/generate/${cl.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{cl.company_name}</CardTitle>
                      <Badge variant={cl.status === "completed" ? "default" : "secondary"}>
                        {cl.status === "completed" ? "완료" : "작성중"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{cl.position}</p>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            아직 작성한 자소서가 없습니다.{" "}
            <Link href="/generate" className="text-primary underline">첫 자소서 만들기</Link>
          </p>
        )}
      </div>
    </div>
  );
}
