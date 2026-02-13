import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function MyPage() {
  const user = await getUser();
  if (!user) redirect("/auth/login");

  const supabase = await createClient();
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">마이페이지</h1>

      <Card>
        <CardHeader><CardTitle>계정 정보</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">이름</span>
            <span>{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">이메일</span>
            <span>{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">플랜</span>
            <Badge>{user.plan === "subscribe" ? "구독" : "무료"}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">남은 크레딧</span>
            <span className="font-bold">{user.credits}개</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>결제 내역</CardTitle></CardHeader>
        <CardContent>
          {payments && payments.length > 0 ? (
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm">{p.type === "one_time" ? "건당 결제" : "구독"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("ko-KR")}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{p.amount.toLocaleString()}원</p>
                    <Badge variant={p.status === "completed" ? "default" : "secondary"} className="text-xs">
                      {p.status === "completed" ? "완료" : p.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">결제 내역이 없습니다.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
