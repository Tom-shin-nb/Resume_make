"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { signOut } from "@/lib/supabase/auth";

interface NavUserMenuProps {
  userName: string;
  credits: number;
}

export function NavUserMenu({ userName, credits }: NavUserMenuProps) {
  return (
    <div className="flex items-center gap-3">
      <Badge variant="secondary">크레딧 {credits}개</Badge>
      <Link href="/mypage">
        <Button variant="outline" size="sm">{userName || "마이페이지"}</Button>
      </Link>
      <form action={signOut}>
        <Button variant="ghost" size="sm" type="submit">로그아웃</Button>
      </form>
    </div>
  );
}
