import Link from "next/link";
import { getUser } from "@/lib/supabase/auth";
import { NavUserMenu } from "./nav-user-menu";
import { StickyHeader } from "./sticky-header";
import { Button } from "@/components/ui/button";

export async function Header() {
  const user = await getUser();

  return (
    <StickyHeader>
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          <span className="text-blue-600 dark:text-blue-400">자소서</span>
          <span>AI</span>
        </Link>
        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost">대시보드</Button>
              </Link>
              <Link href="/experience">
                <Button variant="ghost">경험카드</Button>
              </Link>
              <Link href="/generate">
                <Button variant="ghost">자소서 생성</Button>
              </Link>
              <NavUserMenu userName={user.name} credits={user.credits} />
            </>
          ) : (
            <>
              <Link href="/pricing">
                <Button variant="ghost">요금제</Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="ghost">로그인</Button>
              </Link>
              <Link href="/auth/signup">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  무료로 시작하기
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </StickyHeader>
  );
}
