# 자소서 AI 서비스 MVP 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 3C4P 프레임워크 기반 경험카드로 AI 자소서 초안을 생성하는 웹 서비스 MVP 구축

**Architecture:** Next.js 14 App Router 올인원 플랫폼. Supabase로 DB/Auth 처리, Gemini API로 AI 생성, Toss Payments로 결제. 프롬프트 모듈은 rules(공통 룰) + skills(항목별 스킬)로 분리하여 builder가 조합.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase, Google Gemini API, Toss Payments

---

### Task 1: 프로젝트 초기 설정

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`
- Create: `.env.local`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`

**Step 1: Next.js 프로젝트 생성**

Run:
```bash
cd C:\Users\신중석\Desktop\resume_make
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

선택 옵션: Turbopack=Yes

**Step 2: shadcn/ui 초기화**

Run:
```bash
npx shadcn@latest init -d
```

**Step 3: 자주 쓸 shadcn/ui 컴포넌트 설치**

Run:
```bash
npx shadcn@latest add button card input label textarea form dialog tabs badge separator toast
```

**Step 4: 필요한 패키지 설치**

Run:
```bash
npm install @supabase/supabase-js @supabase/ssr @google/generative-ai
```

**Step 5: 환경변수 파일 생성**

Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_TOSS_CLIENT_KEY=your_toss_client_key
TOSS_SECRET_KEY=your_toss_secret_key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**Step 6: 앱 실행 확인**

Run: `npm run dev`
Expected: localhost:3000에서 Next.js 기본 페이지 표시

**Step 7: Commit**

```bash
git add -A
git commit -m "chore: initialize Next.js project with shadcn/ui and dependencies"
```

---

### Task 2: Supabase 클라이언트 설정

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/middleware.ts`
- Create: `src/lib/types/database.ts`

**Step 1: Supabase 브라우저 클라이언트 생성**

Create `src/lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

**Step 2: Supabase 서버 클라이언트 생성**

Create `src/lib/supabase/server.ts`:
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component에서는 무시
          }
        },
      },
    }
  );
}
```

**Step 3: Supabase 미들웨어 헬퍼 생성**

Create `src/lib/supabase/middleware.ts`:
```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 인증되지 않은 사용자가 보호된 페이지에 접근 시 리다이렉트
  const protectedPaths = ["/dashboard", "/experience", "/generate", "/mypage", "/payment"];
  const isProtected = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
```

**Step 4: Next.js 미들웨어 생성**

Create `src/middleware.ts`:
```typescript
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

**Step 5: DB 타입 정의**

Create `src/lib/types/database.ts`:
```typescript
export type UserPlan = "free" | "subscribe";
export type CoverLetterStatus = "draft" | "completed";
export type PaymentType = "subscription" | "one_time";
export type PaymentStatus = "pending" | "completed" | "failed" | "cancelled";

export interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  plan: UserPlan;
  created_at: string;
}

export interface ExperienceCard {
  id: string;
  user_id: string;
  title: string;
  customer_primary: string;
  customer_secondary: string;
  customer_tertiary: string;
  company: string;
  competition: string;
  product: string;
  place: string;
  price: string;
  promotion: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CoverLetter {
  id: string;
  user_id: string;
  company_name: string;
  position: string;
  status: CoverLetterStatus;
  created_at: string;
  updated_at: string;
}

export interface CoverLetterItem {
  id: string;
  cover_letter_id: string;
  question: string;
  experience_card_ids: string[];
  generated_content: string | null;
  edited_content: string | null;
  order: number;
}

export interface Payment {
  id: string;
  user_id: string;
  type: PaymentType;
  amount: number;
  status: PaymentStatus;
  toss_payment_key: string | null;
  created_at: string;
}
```

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add Supabase client setup, middleware, and DB types"
```

---

### Task 3: Supabase DB 스키마 및 RLS 설정

**Files:**
- Create: `supabase/schema.sql`

**Step 1: SQL 스키마 파일 작성**

Create `supabase/schema.sql`:
```sql
-- Users 프로필 테이블 (Supabase Auth와 연동)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  credits INTEGER NOT NULL DEFAULT 3,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'subscribe')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 경험카드 테이블 (3C4P)
CREATE TABLE public.experience_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  customer_primary TEXT NOT NULL DEFAULT '',
  customer_secondary TEXT NOT NULL DEFAULT '',
  customer_tertiary TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  competition TEXT NOT NULL DEFAULT '',
  product TEXT NOT NULL DEFAULT '',
  place TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL DEFAULT '',
  promotion TEXT NOT NULL DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 자소서 테이블
CREATE TABLE public.cover_letters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  company_name TEXT NOT NULL,
  position TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 자소서 항목 테이블
CREATE TABLE public.cover_letter_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cover_letter_id UUID REFERENCES public.cover_letters(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  experience_card_ids UUID[] DEFAULT '{}',
  generated_content TEXT,
  edited_content TEXT,
  "order" INTEGER NOT NULL DEFAULT 0
);

-- 결제 내역 테이블
CREATE TABLE public.payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('subscription', 'one_time')),
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  toss_payment_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS 활성화
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cover_letter_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 본인 데이터만 접근
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can CRUD own experience cards" ON public.experience_cards FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD own cover letters" ON public.cover_letters FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD own cover letter items" ON public.cover_letter_items
  FOR ALL USING (
    cover_letter_id IN (SELECT id FROM public.cover_letters WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);

-- 회원가입 시 자동으로 users 테이블에 프로필 생성하는 트리거
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, credits, plan)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    3,
    'free'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_experience_cards_updated_at
  BEFORE UPDATE ON public.experience_cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_cover_letters_updated_at
  BEFORE UPDATE ON public.cover_letters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
```

**Step 2: Supabase 대시보드에서 SQL 실행**

- Supabase 프로젝트 생성 (https://supabase.com)
- SQL Editor에서 위 스키마 실행
- `.env.local`에 실제 Supabase URL과 키 입력

**Step 3: Commit**

```bash
git add supabase/schema.sql
git commit -m "feat: add Supabase database schema with RLS policies"
```

---

### Task 4: 공통 레이아웃 및 네비게이션

**Files:**
- Modify: `src/app/layout.tsx`
- Create: `src/components/layout/header.tsx`
- Create: `src/components/layout/nav-user-menu.tsx`
- Create: `src/lib/supabase/auth.ts`

**Step 1: Auth 헬퍼 함수 작성**

Create `src/lib/supabase/auth.ts`:
```typescript
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
```

**Step 2: Header 컴포넌트 작성**

Create `src/components/layout/header.tsx`:
```tsx
import Link from "next/link";
import { getUser } from "@/lib/supabase/auth";
import { NavUserMenu } from "./nav-user-menu";
import { Button } from "@/components/ui/button";

export async function Header() {
  const user = await getUser();

  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          자소서AI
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
                <Button>무료로 시작하기</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
```

**Step 3: NavUserMenu 클라이언트 컴포넌트 작성**

Create `src/components/layout/nav-user-menu.tsx`:
```tsx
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
```

**Step 4: 루트 레이아웃에 Header 적용**

Modify `src/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "자소서AI - 3C4P 기반 AI 자기소개서 작성",
  description: "경험카드를 작성하면 AI가 논리적인 자소서 초안을 생성해드립니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        <Header />
        <main className="container mx-auto px-4 py-8">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
```

**Step 5: 빌드 확인**

Run: `npm run build`
Expected: 컴파일 성공 (Supabase 연결 없이도 빌드 통과)

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add shared layout with header and navigation"
```

---

### Task 5: 인증 (회원가입/로그인)

**Files:**
- Create: `src/app/auth/signup/page.tsx`
- Create: `src/app/auth/login/page.tsx`
- Create: `src/app/auth/callback/route.ts`
- Create: `src/components/auth/signup-form.tsx`
- Create: `src/components/auth/login-form.tsx`

**Step 1: 회원가입 폼 컴포넌트**

Create `src/components/auth/signup-form.tsx`:
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>회원가입</CardTitle>
        <CardDescription>가입 즉시 무료 크레딧 3개가 지급됩니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">이름</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "가입 중..." : "무료로 시작하기"}
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            이미 계정이 있으신가요? <Link href="/auth/login" className="text-primary underline">로그인</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
```

**Step 2: 로그인 폼 컴포넌트**

Create `src/components/auth/login-form.tsx`:
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>로그인</CardTitle>
        <CardDescription>계정에 로그인하세요.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "로그인 중..." : "로그인"}
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            계정이 없으신가요? <Link href="/auth/signup" className="text-primary underline">회원가입</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
```

**Step 3: 인증 페이지 작성**

Create `src/app/auth/signup/page.tsx`:
```tsx
import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <SignupForm />
    </div>
  );
}
```

Create `src/app/auth/login/page.tsx`:
```tsx
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LoginForm />
    </div>
  );
}
```

**Step 4: Auth 콜백 라우트**

Create `src/app/auth/callback/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add authentication pages (signup, login, callback)"
```

---

### Task 6: 경험카드 CRUD

**Files:**
- Create: `src/app/experience/page.tsx`
- Create: `src/app/experience/new/page.tsx`
- Create: `src/app/experience/[id]/page.tsx`
- Create: `src/components/experience/experience-card-form.tsx`
- Create: `src/components/experience/experience-card-list.tsx`
- Create: `src/app/api/experience/route.ts`
- Create: `src/app/api/experience/[id]/route.ts`

**Step 1: 경험카드 API 라우트 (CRUD)**

Create `src/app/api/experience/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("experience_cards")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { data, error } = await supabase
    .from("experience_cards")
    .insert({ ...body, user_id: user.id })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
```

Create `src/app/api/experience/[id]/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("experience_cards")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { data, error } = await supabase
    .from("experience_cards")
    .update(body)
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("experience_cards")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
```

**Step 2: 경험카드 폼 컴포넌트 (3C4P)**

Create `src/components/experience/experience-card-form.tsx`:
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ExperienceCard } from "@/lib/types/database";

interface ExperienceCardFormProps {
  initialData?: ExperienceCard;
}

export function ExperienceCardForm({ initialData }: ExperienceCardFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = !!initialData;

  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    customer_primary: initialData?.customer_primary ?? "",
    customer_secondary: initialData?.customer_secondary ?? "",
    customer_tertiary: initialData?.customer_tertiary ?? "",
    company: initialData?.company ?? "",
    competition: initialData?.competition ?? "",
    product: initialData?.product ?? "",
    place: initialData?.place ?? "",
    price: initialData?.price ?? "",
    promotion: initialData?.promotion ?? "",
    tags: initialData?.tags?.join(", ") ?? "",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };

    const url = isEdit ? `/api/experience/${initialData.id}` : "/api/experience";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      router.push("/experience");
      router.refresh();
    } else {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "경험카드 수정" : "새 경험카드 작성"}</CardTitle>
          <CardDescription>3C4P 프레임워크를 기반으로 경험을 구조화하세요.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">경험 제목</Label>
            <Input id="title" value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="예: 마케팅 캠페인 기획 프로젝트" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">태그 (쉼표로 구분)</Label>
            <Input id="tags" value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="예: 리더십, 협업, 문제해결" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3C - 상황 분석</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer_primary">Customer - 1차 고객 (돈을 지불하는 사람)</Label>
            <Textarea id="customer_primary" value={form.customer_primary} onChange={(e) => update("customer_primary", e.target.value)} placeholder="만족시켜야 했던 핵심 대상은 누구인가요?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_secondary">Customer - 2차 고객 (협력 부서/팀)</Label>
            <Textarea id="customer_secondary" value={form.customer_secondary} onChange={(e) => update("customer_secondary", e.target.value)} placeholder="협력해야 했던 부서나 팀은?" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_tertiary">Customer - 3차 고객 (상사/동료)</Label>
            <Textarea id="customer_tertiary" value={form.customer_tertiary} onChange={(e) => update("customer_tertiary", e.target.value)} placeholder="함께 일했던 상사, 교수님, 동료는?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="company">Company - 당시 상황/목표/문제점</Label>
            <Textarea id="company" value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="당시 팀의 목표, 문제점, 기회 상황은?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="competition">Competition - 경쟁 분석/차별화</Label>
            <Textarea id="competition" value={form.competition} onChange={(e) => update("competition", e.target.value)} placeholder="경쟁사 분석이나 새로운 방법을 찾은 내용은?" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>4P - 실행과 성과</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product">Product - 성과/결과물</Label>
            <Textarea id="product" value={form.product} onChange={(e) => update("product", e.target.value)} placeholder="어떤 성과나 결과물을 만들었나요?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="place">Place - 문제 해결 포인트</Label>
            <Textarea id="place" value={form.place} onChange={(e) => update("place", e.target.value)} placeholder="성과를 내기 위해 찾은 핵심 해결 포인트는?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="price">Price - 효율성 개선</Label>
            <Textarea id="price" value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="비용 절감, 시간 단축 등 효율성 개선 내용은?" />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="promotion">Promotion - 설득/소통 과정</Label>
            <Textarea id="promotion" value={form.promotion} onChange={(e) => update("promotion", e.target.value)} placeholder="설득하거나 의사소통했던 과정은?" />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>취소</Button>
        <Button type="submit" disabled={loading}>
          {loading ? "저장 중..." : isEdit ? "수정 완료" : "경험카드 저장"}
        </Button>
      </div>
    </form>
  );
}
```

**Step 3: 경험카드 목록 컴포넌트**

Create `src/components/experience/experience-card-list.tsx`:
```tsx
"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ExperienceCard } from "@/lib/types/database";

interface ExperienceCardListProps {
  cards: ExperienceCard[];
}

export function ExperienceCardList({ cards }: ExperienceCardListProps) {
  const router = useRouter();

  async function handleDelete(id: string) {
    if (!confirm("이 경험카드를 삭제하시겠습니까?")) return;
    await fetch(`/api/experience/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">아직 작성한 경험카드가 없습니다.</p>
        <Button onClick={() => router.push("/experience/new")}>첫 경험카드 작성하기</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => (
        <Card key={card.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push(`/experience/${card.id}`)}>
          <CardHeader>
            <CardTitle className="text-lg">{card.title}</CardTitle>
            <div className="flex gap-2 flex-wrap">
              {card.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-2">{card.product || "성과 미입력"}</p>
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); router.push(`/experience/${card.id}`); }}>수정</Button>
              <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(card.id); }}>삭제</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

**Step 4: 경험카드 페이지들**

Create `src/app/experience/page.tsx`:
```tsx
import { createClient } from "@/lib/supabase/server";
import { ExperienceCardList } from "@/components/experience/experience-card-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ExperiencePage() {
  const supabase = await createClient();
  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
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
```

Create `src/app/experience/new/page.tsx`:
```tsx
import { ExperienceCardForm } from "@/components/experience/experience-card-form";

export default function NewExperiencePage() {
  return <ExperienceCardForm />;
}
```

Create `src/app/experience/[id]/page.tsx`:
```tsx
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
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add experience card CRUD with 3C4P form"
```

---

### Task 7: 프롬프트/룰/스킬 모듈

**Files:**
- Create: `src/prompts/types.ts`
- Create: `src/prompts/rules/base-rules.ts`
- Create: `src/prompts/rules/what-why-how.ts`
- Create: `src/prompts/rules/formatting.ts`
- Create: `src/prompts/skills/motivation.ts`
- Create: `src/prompts/skills/growth.ts`
- Create: `src/prompts/skills/strengths-weaknesses.ts`
- Create: `src/prompts/skills/teamwork.ts`
- Create: `src/prompts/skills/challenge.ts`
- Create: `src/prompts/skills/achievement.ts`
- Create: `src/prompts/skills/career-vision.ts`
- Create: `src/prompts/skills/personality.ts`
- Create: `src/prompts/builder.ts`

**Step 1: 타입 정의**

Create `src/prompts/types.ts`:
```typescript
import type { ExperienceCard } from "@/lib/types/database";

export interface Skill {
  name: string;
  keywords: string[];
  description: string;
  rules: string[];
  focusAreas: string[];  // 3C4P 중 어느 부분을 강조할지
}

export interface GenerationInput {
  companyName: string;
  position: string;
  question: string;
  experienceCards: ExperienceCard[];
  maxLength?: number;
}

export interface PromptResult {
  systemPrompt: string;
  userPrompt: string;
}
```

**Step 2: 공통 룰 작성**

Create `src/prompts/rules/base-rules.ts`:
```typescript
export const baseRules = [
  "반드시 경험카드에 작성된 실제 경험 내용만 사용하여 작성한다.",
  "형용사와 수식어를 모두 제거하고 사실 기반으로 작성한다.",
  "블록식 논리 구조로 탄탄하게 작성한다.",
  "3C4P 프레임워크로 설명되지 않는 내용은 제거한다.",
  "구체적인 수치와 데이터를 활용한다.",
  "추상적인 표현 대신 행동과 결과를 명시한다.",
  "지원하는 회사와 직무에 맞게 경험을 연결한다.",
];

export const baseRulesText = baseRules.map((r, i) => `${i + 1}. ${r}`).join("\n");
```

Create `src/prompts/rules/what-why-how.ts`:
```typescript
export const whatWhyHowRule = `
## What-Why-How 프레임 구조

자소서 각 항목은 다음 구조로 작성한다:

**[소제목]** - 핵심 키워드를 담은 한 줄 소제목

**What (무엇을):**
- 어떤 상황에서 어떤 과제/목표가 있었는지 간결하게 서술

**Why (왜):**
- 왜 그 문제가 중요했는지, 왜 그 방식을 선택했는지 논리적 근거 제시

**How (어떻게):**
- 구체적으로 어떤 행동을 했는지, 3C4P 내용을 바탕으로 서술

**[인사이트]:**
- 이 경험에서 얻은 교훈과 지원 직무에 대한 연결점
`.trim();
```

Create `src/prompts/rules/formatting.ts`:
```typescript
export function getFormattingRules(maxLength?: number) {
  const rules = [
    "존댓말(합니다체)로 작성한다.",
    "한 문단은 2~3문장으로 구성한다.",
    "소제목을 활용하여 가독성을 높인다.",
  ];

  if (maxLength) {
    rules.push(`전체 글자수는 공백 포함 ${maxLength}자 이내로 작성한다.`);
  }

  return rules.join("\n");
}
```

**Step 3: 항목별 스킬 작성**

Create `src/prompts/skills/motivation.ts`:
```typescript
import type { Skill } from "../types";

export const motivationSkill: Skill = {
  name: "지원동기",
  keywords: ["지원동기", "지원 이유", "왜 우리 회사", "입사 지원", "지원하게 된"],
  description: "회사와 직무에 대한 지원동기를 작성하는 스킬",
  rules: [
    "회사의 구체적 사업/제품/가치와 본인 경험을 연결할 것",
    "단순 칭찬이 아닌, 본인이 기여할 수 있는 포인트를 제시할 것",
    "지원 직무에서 필요한 역량과 본인의 경험을 매칭할 것",
  ],
  focusAreas: ["company", "competition", "product"],
};
```

Create `src/prompts/skills/growth.ts`:
```typescript
import type { Skill } from "../types";

export const growthSkill: Skill = {
  name: "성장과정",
  keywords: ["성장과정", "성장배경", "자라온 환경", "가치관 형성"],
  description: "성장과정과 가치관 형성 경험을 작성하는 스킬",
  rules: [
    "구체적인 사건과 그로 인한 변화를 중심으로 작성할 것",
    "가치관이 형성된 계기와 과정을 논리적으로 서술할 것",
    "성장 경험이 지원 직무와 어떻게 연결되는지 제시할 것",
  ],
  focusAreas: ["company", "customer_tertiary", "promotion"],
};
```

Create `src/prompts/skills/strengths-weaknesses.ts`:
```typescript
import type { Skill } from "../types";

export const strengthsWeaknessesSkill: Skill = {
  name: "장단점",
  keywords: ["장단점", "장점", "단점", "강점", "약점", "성격의 장단점"],
  description: "성격의 장단점을 경험 기반으로 작성하는 스킬",
  rules: [
    "장점은 구체적 경험과 성과로 증명할 것",
    "단점은 인식 과정과 극복 노력을 함께 서술할 것",
    "직무 관련성이 높은 장단점을 선택할 것",
  ],
  focusAreas: ["product", "place", "promotion"],
};
```

Create `src/prompts/skills/teamwork.ts`:
```typescript
import type { Skill } from "../types";

export const teamworkSkill: Skill = {
  name: "협업경험",
  keywords: ["협업", "팀워크", "팀 프로젝트", "갈등", "갈등 해결", "협력"],
  description: "팀워크와 협업 경험을 작성하는 스킬",
  rules: [
    "팀 내 본인의 구체적 역할과 기여를 명시할 것",
    "갈등이나 어려움이 있었다면 해결 과정을 상세히 서술할 것",
    "협업을 통해 얻은 성과를 수치화할 것",
  ],
  focusAreas: ["customer_secondary", "customer_tertiary", "promotion", "product"],
};
```

Create `src/prompts/skills/challenge.ts`:
```typescript
import type { Skill } from "../types";

export const challengeSkill: Skill = {
  name: "어려움극복",
  keywords: ["어려움", "극복", "실패", "위기", "도전", "문제 해결", "난관"],
  description: "어려움을 극복한 경험을 작성하는 스킬",
  rules: [
    "어려움의 구체적 상황과 원인을 명확히 서술할 것",
    "해결을 위한 분석 과정과 행동을 단계별로 제시할 것",
    "극복 후 얻은 결과와 교훈을 직무와 연결할 것",
  ],
  focusAreas: ["company", "competition", "place", "price"],
};
```

Create `src/prompts/skills/achievement.ts`:
```typescript
import type { Skill } from "../types";

export const achievementSkill: Skill = {
  name: "성취경험",
  keywords: ["성취", "성과", "목표 달성", "최고의 경험", "가장 잘한", "자랑"],
  description: "성취와 성과 경험을 작성하는 스킬",
  rules: [
    "목표 설정 배경과 과정을 구체적으로 서술할 것",
    "성과를 수치와 데이터로 증명할 것",
    "본인만의 차별화된 접근 방식을 강조할 것",
  ],
  focusAreas: ["product", "price", "competition", "place"],
};
```

Create `src/prompts/skills/career-vision.ts`:
```typescript
import type { Skill } from "../types";

export const careerVisionSkill: Skill = {
  name: "입사후포부",
  keywords: ["입사 후", "포부", "비전", "목표", "기여", "계획", "10년 후"],
  description: "입사 후 포부와 커리어 비전을 작성하는 스킬",
  rules: [
    "단기(1~2년)와 중장기(3~5년) 목표를 구분하여 제시할 것",
    "회사의 사업 방향과 본인의 목표를 연결할 것",
    "구체적인 행동 계획을 포함할 것",
  ],
  focusAreas: ["company", "competition", "product"],
};
```

Create `src/prompts/skills/personality.ts`:
```typescript
import type { Skill } from "../types";

export const personalitySkill: Skill = {
  name: "성격가치관",
  keywords: ["성격", "가치관", "인생관", "좌우명", "생활신조", "본인을 표현"],
  description: "성격과 가치관을 경험 기반으로 작성하는 스킬",
  rules: [
    "추상적 설명 대신 구체적 에피소드로 성격을 증명할 것",
    "해당 성격이 직무 수행에 어떻게 도움이 되는지 연결할 것",
    "타인의 평가나 피드백을 근거로 활용할 것",
  ],
  focusAreas: ["customer_tertiary", "promotion", "place"],
};
```

**Step 4: 빌더 작성**

Create `src/prompts/builder.ts`:
```typescript
import type { Skill, GenerationInput, PromptResult } from "./types";
import type { ExperienceCard } from "@/lib/types/database";
import { baseRulesText } from "./rules/base-rules";
import { whatWhyHowRule } from "./rules/what-why-how";
import { getFormattingRules } from "./rules/formatting";
import { motivationSkill } from "./skills/motivation";
import { growthSkill } from "./skills/growth";
import { strengthsWeaknessesSkill } from "./skills/strengths-weaknesses";
import { teamworkSkill } from "./skills/teamwork";
import { challengeSkill } from "./skills/challenge";
import { achievementSkill } from "./skills/achievement";
import { careerVisionSkill } from "./skills/career-vision";
import { personalitySkill } from "./skills/personality";

const allSkills: Skill[] = [
  motivationSkill,
  growthSkill,
  strengthsWeaknessesSkill,
  teamworkSkill,
  challengeSkill,
  achievementSkill,
  careerVisionSkill,
  personalitySkill,
];

export function detectSkill(question: string): Skill | null {
  for (const skill of allSkills) {
    if (skill.keywords.some((kw) => question.includes(kw))) {
      return skill;
    }
  }
  return null;
}

function formatExperienceCard(card: ExperienceCard): string {
  const sections = [
    `## ${card.title}`,
    card.customer_primary && `- 1차 고객: ${card.customer_primary}`,
    card.customer_secondary && `- 2차 고객: ${card.customer_secondary}`,
    card.customer_tertiary && `- 3차 고객: ${card.customer_tertiary}`,
    card.company && `- 당시 상황/목표: ${card.company}`,
    card.competition && `- 경쟁/차별화: ${card.competition}`,
    card.product && `- 성과: ${card.product}`,
    card.place && `- 해결 포인트: ${card.place}`,
    card.price && `- 효율성 개선: ${card.price}`,
    card.promotion && `- 설득/소통: ${card.promotion}`,
  ];
  return sections.filter(Boolean).join("\n");
}

export function buildPrompt(input: GenerationInput): PromptResult {
  const skill = detectSkill(input.question);

  const systemParts = [
    "당신은 자기소개서 작성 전문가입니다.",
    "",
    "## 기본 작성 원칙",
    baseRulesText,
    "",
    whatWhyHowRule,
    "",
    "## 포맷 규칙",
    getFormattingRules(input.maxLength),
  ];

  if (skill) {
    systemParts.push(
      "",
      `## 항목별 스킬: ${skill.name}`,
      skill.rules.map((r, i) => `${i + 1}. ${r}`).join("\n"),
      "",
      `강조할 3C4P 영역: ${skill.focusAreas.join(", ")}`,
    );
  }

  const experienceText = input.experienceCards
    .map(formatExperienceCard)
    .join("\n\n---\n\n");

  const userPrompt = [
    `지원회사: ${input.companyName}`,
    `지원직무: ${input.position}`,
    `자소서 질문: ${input.question}`,
    "",
    "## 사용할 경험카드",
    experienceText,
    "",
    "위 경험카드를 바탕으로 자소서 항목을 작성해주세요.",
  ].join("\n");

  return {
    systemPrompt: systemParts.join("\n"),
    userPrompt,
  };
}
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add prompt rules, skills, and builder module (3C4P)"
```

---

### Task 8: AI 자소서 생성 API

**Files:**
- Create: `src/lib/gemini.ts`
- Create: `src/app/api/generate/route.ts`

**Step 1: Gemini 클라이언트 작성**

Create `src/lib/gemini.ts`:
```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateCoverLetter(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: systemPrompt,
  });

  const result = await model.generateContent(userPrompt);
  const response = result.response;
  return response.text();
}
```

**Step 2: 자소서 생성 API 라우트**

Create `src/app/api/generate/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { buildPrompt } from "@/prompts/builder";
import { generateCoverLetter } from "@/lib/gemini";
import type { ExperienceCard } from "@/lib/types/database";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // 크레딧 확인
  const { data: profile } = await supabase
    .from("users")
    .select("credits")
    .eq("id", user.id)
    .single();

  if (!profile || profile.credits <= 0) {
    return NextResponse.json({ error: "크레딧이 부족합니다." }, { status: 402 });
  }

  const body = await request.json();
  const { companyName, position, question, experienceCardIds, maxLength, coverLetterId, itemId } = body;

  // 경험카드 조회
  const { data: cards } = await supabase
    .from("experience_cards")
    .select("*")
    .in("id", experienceCardIds);

  if (!cards || cards.length === 0) {
    return NextResponse.json({ error: "경험카드를 선택해주세요." }, { status: 400 });
  }

  // 프롬프트 빌드
  const { systemPrompt, userPrompt } = buildPrompt({
    companyName,
    position,
    question,
    experienceCards: cards as ExperienceCard[],
    maxLength,
  });

  // AI 생성
  let generatedContent: string;
  try {
    generatedContent = await generateCoverLetter(systemPrompt, userPrompt);
  } catch (e) {
    return NextResponse.json({ error: "AI 생성에 실패했습니다." }, { status: 500 });
  }

  // 크레딧 차감 (성공 시에만)
  await supabase
    .from("users")
    .update({ credits: profile.credits - 1 })
    .eq("id", user.id);

  // 자소서 항목 저장
  if (coverLetterId && itemId) {
    await supabase
      .from("cover_letter_items")
      .update({
        generated_content: generatedContent,
        experience_card_ids: experienceCardIds,
      })
      .eq("id", itemId);
  }

  return NextResponse.json({
    content: generatedContent,
    remainingCredits: profile.credits - 1,
  });
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add Gemini AI generation API with credit system"
```

---

### Task 9: 자소서 생성 페이지

**Files:**
- Create: `src/app/generate/page.tsx`
- Create: `src/app/generate/[id]/page.tsx`
- Create: `src/components/generate/generate-form.tsx`
- Create: `src/components/generate/cover-letter-editor.tsx`
- Create: `src/app/api/cover-letters/route.ts`
- Create: `src/app/api/cover-letters/[id]/route.ts`

**Step 1: 자소서 CRUD API**

Create `src/app/api/cover-letters/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { companyName, position, items } = await request.json();

  const { data: coverLetter, error } = await supabase
    .from("cover_letters")
    .insert({ user_id: user.id, company_name: companyName, position })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 자소서 항목 생성
  if (items?.length > 0) {
    const itemsToInsert = items.map((item: { question: string }, index: number) => ({
      cover_letter_id: coverLetter.id,
      question: item.question,
      order: index,
    }));

    await supabase.from("cover_letter_items").insert(itemsToInsert);
  }

  const { data: fullCoverLetter } = await supabase
    .from("cover_letters")
    .select("*, cover_letter_items(*)")
    .eq("id", coverLetter.id)
    .single();

  return NextResponse.json(fullCoverLetter, { status: 201 });
}
```

Create `src/app/api/cover-letters/[id]/route.ts`:
```typescript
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
```

**Step 2: 자소서 생성 폼**

Create `src/components/generate/generate-form.tsx`:
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExperienceCard } from "@/lib/types/database";

interface GenerateFormProps {
  experienceCards: ExperienceCard[];
}

export function GenerateForm({ experienceCards }: GenerateFormProps) {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("");
  const [items, setItems] = useState([{ question: "" }]);
  const [loading, setLoading] = useState(false);

  function addItem() {
    setItems([...items, { question: "" }]);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function updateItem(index: number, question: string) {
    const updated = [...items];
    updated[index] = { question };
    setItems(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/cover-letters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, position, items }),
    });

    if (res.ok) {
      const data = await res.json();
      router.push(`/generate/${data.id}`);
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>자소서 생성</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company">지원 회사</Label>
            <Input id="company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="예: 삼성전자" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">지원 직무</Label>
            <Input id="position" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="예: 마케팅" required />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>자소서 항목</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={item.question}
                onChange={(e) => updateItem(index, e.target.value)}
                placeholder={`항목 ${index + 1}: 예) 지원동기를 작성해주세요`}
                required
              />
              {items.length > 1 && (
                <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(index)}>삭제</Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addItem}>항목 추가</Button>
        </CardContent>
      </Card>

      {experienceCards.length === 0 && (
        <p className="text-sm text-muted-foreground text-center">
          경험카드를 먼저 작성해주세요. <a href="/experience/new" className="text-primary underline">경험카드 작성하기</a>
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loading || experienceCards.length === 0}>
        {loading ? "생성 중..." : "자소서 생성 시작"}
      </Button>
    </form>
  );
}
```

**Step 3: 자소서 편집기 (항목별 경험카드 선택 + AI 생성 + 편집)**

Create `src/components/generate/cover-letter-editor.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { ExperienceCard, CoverLetterItem } from "@/lib/types/database";

interface CoverLetterEditorProps {
  coverLetterId: string;
  companyName: string;
  position: string;
  items: CoverLetterItem[];
  experienceCards: ExperienceCard[];
}

export function CoverLetterEditor({
  coverLetterId,
  companyName,
  position,
  items: initialItems,
  experienceCards,
}: CoverLetterEditorProps) {
  const [items, setItems] = useState(initialItems);
  const [selectedCards, setSelectedCards] = useState<Record<string, string[]>>({});
  const [generatingItemId, setGeneratingItemId] = useState<string | null>(null);

  function toggleCard(itemId: string, cardId: string) {
    setSelectedCards((prev) => {
      const current = prev[itemId] ?? [];
      return {
        ...prev,
        [itemId]: current.includes(cardId)
          ? current.filter((id) => id !== cardId)
          : [...current, cardId],
      };
    });
  }

  async function handleGenerate(item: CoverLetterItem) {
    const cardIds = selectedCards[item.id];
    if (!cardIds?.length) return alert("경험카드를 선택해주세요.");

    setGeneratingItemId(item.id);

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName,
        position,
        question: item.question,
        experienceCardIds: cardIds,
        coverLetterId,
        itemId: item.id,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, generated_content: data.content } : i
        )
      );
    } else {
      const err = await res.json();
      alert(err.error || "생성에 실패했습니다.");
    }

    setGeneratingItemId(null);
  }

  function updateEditedContent(itemId: string, content: string) {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, edited_content: content } : i))
    );
  }

  async function handleSave() {
    await fetch(`/api/cover-letters/${coverLetterId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          id: i.id,
          edited_content: i.edited_content || i.generated_content,
        })),
        status: "completed",
      }),
    });
    alert("저장되었습니다.");
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">{companyName} - {position}</h1>
      </div>

      {items
        .sort((a, b) => a.order - b.order)
        .map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="text-lg">{item.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 경험카드 선택 */}
              <div>
                <p className="text-sm font-medium mb-2">경험카드 선택:</p>
                <div className="flex flex-wrap gap-2">
                  {experienceCards.map((card) => (
                    <Badge
                      key={card.id}
                      variant={(selectedCards[item.id] ?? []).includes(card.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleCard(item.id, card.id)}
                    >
                      {card.title}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => handleGenerate(item)}
                disabled={generatingItemId === item.id}
                size="sm"
              >
                {generatingItemId === item.id ? "생성 중..." : "AI 초안 생성"}
              </Button>

              {/* 생성된 내용 표시 및 편집 */}
              {item.generated_content && (
                <>
                  <Separator />
                  <Textarea
                    value={item.edited_content || item.generated_content}
                    onChange={(e) => updateEditedContent(item.id, e.target.value)}
                    rows={12}
                    className="min-h-[200px]"
                  />
                </>
              )}
            </CardContent>
          </Card>
        ))}

      <Button onClick={handleSave} className="w-full" size="lg">
        자소서 저장
      </Button>
    </div>
  );
}
```

**Step 4: 페이지 컴포넌트**

Create `src/app/generate/page.tsx`:
```tsx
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
```

Create `src/app/generate/[id]/page.tsx`:
```tsx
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
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add cover letter generation flow with editor"
```

---

### Task 10: 대시보드

**Files:**
- Create: `src/app/dashboard/page.tsx`

**Step 1: 대시보드 페이지**

Create `src/app/dashboard/page.tsx`:
```tsx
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
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add dashboard page with stats and cover letter list"
```

---

### Task 11: 랜딩페이지

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: 랜딩페이지 작성**

Modify `src/app/page.tsx`:
```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="space-y-16 py-8">
      {/* Hero */}
      <section className="text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          3C4P 프레임워크로<br />논리적인 자소서를 만드세요
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          경험카드에 경험을 구조화하면, AI가 항목별 맞춤 자소서 초안을 생성합니다.
          형용사 없이, 논리적으로, 경험에 기반하여.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg">무료로 시작하기</Button>
          </Link>
          <Link href="/pricing">
            <Button size="lg" variant="outline">요금제 보기</Button>
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">가입 즉시 무료 크레딧 3개 제공</p>
      </section>

      {/* 사용법 */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">3단계로 완성하는 자소서</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>1. 경험카드 작성</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                3C4P 프레임워크로 경험을 구조화하세요. Customer, Company, Competition + Product, Place, Price, Promotion
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>2. 자소서 항목 입력</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                지원 회사, 직무, 자소서 질문을 입력하고 사용할 경험카드를 선택하세요.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>3. AI 초안 생성</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                AI가 What-Why-How 프레임으로 논리적인 자소서를 생성합니다. 직접 수정도 가능합니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 3C4P 설명 */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">3C4P 프레임워크란?</h2>
        <div className="grid gap-4 md:grid-cols-2 max-w-4xl mx-auto">
          <Card>
            <CardHeader><CardTitle>3C</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Customer</strong> - 만족시켜야 했던 고객 (1차/2차/3차)</p>
              <p><strong>Company</strong> - 당시 상황, 목표, 문제점</p>
              <p><strong>Competition</strong> - 경쟁 분석, 차별화 방법</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>4P</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Product</strong> - 성과와 결과물</p>
              <p><strong>Place</strong> - 문제 해결 포인트</p>
              <p><strong>Price</strong> - 효율성 개선 (비용/시간 절감)</p>
              <p><strong>Promotion</strong> - 설득과 소통 과정</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center space-y-4">
        <h2 className="text-3xl font-bold">지금 바로 시작하세요</h2>
        <p className="text-muted-foreground">무료 크레딧 3개로 자소서 AI를 체험해보세요.</p>
        <Link href="/auth/signup">
          <Button size="lg">무료로 시작하기</Button>
        </Link>
      </section>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add landing page with 3C4P explanation"
```

---

### Task 12: 요금제 페이지 + Toss Payments 결제

**Files:**
- Create: `src/app/pricing/page.tsx`
- Create: `src/app/payment/page.tsx`
- Create: `src/app/api/payment/confirm/route.ts`
- Create: `src/components/payment/payment-button.tsx`

**Step 1: 요금제 페이지**

Create `src/app/pricing/page.tsx`:
```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const plans = [
  { name: "크레딧 1개", price: 1900, credits: 1, description: "자소서 1건 생성" },
  { name: "크레딧 5개", price: 7900, credits: 5, description: "자소서 5건 생성", popular: true },
  { name: "크레딧 10개", price: 13900, credits: 10, description: "자소서 10건 생성" },
];

export default function PricingPage() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">요금제</h1>
        <p className="text-muted-foreground mt-2">필요한 만큼만 결제하세요.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className={plan.popular ? "border-primary" : ""}>
            <CardHeader>
              {plan.popular && <p className="text-sm font-medium text-primary">인기</p>}
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-3xl font-bold">{plan.price.toLocaleString()}원</p>
              <Link href={`/payment?credits=${plan.credits}&amount=${plan.price}`}>
                <Button className="w-full">{plan.popular ? "가장 인기있는 요금제" : "구매하기"}</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

**Step 2: 결제 페이지 (Toss Payments)**

Create `src/components/payment/payment-button.tsx`:
```tsx
"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

interface PaymentButtonProps {
  amount: number;
  credits: number;
  userId: string;
  userEmail: string;
}

export function PaymentButton({ amount, credits, userId, userEmail }: PaymentButtonProps) {
  async function handlePayment() {
    // Toss Payments SDK 로드
    const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
    const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!);
    const payment = tossPayments.payment({ customerKey: userId });

    const orderId = `order_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    await payment.requestPayment({
      method: "CARD",
      amount: { currency: "KRW", value: amount },
      orderId,
      orderName: `자소서AI 크레딧 ${credits}개`,
      customerEmail: userEmail,
      successUrl: `${window.location.origin}/api/payment/confirm?credits=${credits}`,
      failUrl: `${window.location.origin}/pricing?error=payment_failed`,
    });
  }

  return (
    <Button onClick={handlePayment} size="lg" className="w-full">
      {amount.toLocaleString()}원 결제하기
    </Button>
  );
}
```

Create `src/app/payment/page.tsx`:
```tsx
import { getUser } from "@/lib/supabase/auth";
import { redirect } from "next/navigation";
import { PaymentButton } from "@/components/payment/payment-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ credits?: string; amount?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/auth/login");

  const params = await searchParams;
  const credits = Number(params.credits) || 1;
  const amount = Number(params.amount) || 1900;

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>결제 확인</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span>상품</span>
            <span>크레딧 {credits}개</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>결제 금액</span>
            <span>{amount.toLocaleString()}원</span>
          </div>
          <PaymentButton
            amount={amount}
            credits={credits}
            userId={user.id}
            userEmail={user.email}
          />
        </CardContent>
      </Card>
    </div>
  );
}
```

**Step 3: 결제 확인 API**

Create `src/app/api/payment/confirm/route.ts`:
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const credits = Number(searchParams.get("credits")) || 1;

  // Toss Payments 결제 승인
  const confirmRes = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.TOSS_SECRET_KEY}:`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
  });

  if (!confirmRes.ok) {
    return NextResponse.redirect(new URL("/pricing?error=confirm_failed", request.url));
  }

  // 크레딧 추가
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("credits")
      .eq("id", user.id)
      .single();

    if (profile) {
      await supabase
        .from("users")
        .update({ credits: profile.credits + credits })
        .eq("id", user.id);

      // 결제 기록 저장
      await supabase.from("payments").insert({
        user_id: user.id,
        type: "one_time",
        amount: Number(amount),
        status: "completed",
        toss_payment_key: paymentKey,
      });
    }
  }

  return NextResponse.redirect(new URL("/dashboard?payment=success", request.url));
}
```

**Step 4: Toss Payments SDK 설치**

Run:
```bash
npm install @tosspayments/tosspayments-sdk
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add pricing page and Toss Payments integration"
```

---

### Task 13: 마이페이지

**Files:**
- Create: `src/app/mypage/page.tsx`

**Step 1: 마이페이지**

Create `src/app/mypage/page.tsx`:
```tsx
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
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add my page with account info and payment history"
```

---

### Task 14: 최종 확인 및 정리

**Step 1: 빌드 확인**

Run: `npm run build`
Expected: 빌드 성공

**Step 2: .gitignore 확인**

`.env.local`이 `.gitignore`에 포함되어 있는지 확인.

**Step 3: 최종 Commit**

```bash
git add -A
git commit -m "chore: final cleanup and build verification"
```

---

## 요약

| Task | 내용 | 예상 파일 수 |
|------|------|-------------|
| 1 | 프로젝트 초기 설정 | ~5 |
| 2 | Supabase 클라이언트 | 5 |
| 3 | DB 스키마 + RLS | 1 |
| 4 | 레이아웃/네비게이션 | 4 |
| 5 | 인증 (가입/로그인) | 5 |
| 6 | 경험카드 CRUD | 7 |
| 7 | 프롬프트/룰/스킬 | 13 |
| 8 | AI 생성 API | 2 |
| 9 | 자소서 생성 페이지 | 6 |
| 10 | 대시보드 | 1 |
| 11 | 랜딩페이지 | 1 |
| 12 | 요금제 + 결제 | 4 |
| 13 | 마이페이지 | 1 |
| 14 | 최종 확인 | 0 |
| 15 | 보안 수정 (Zod 검증, 인증, 결제 검증) | 10 |
| 16 | 테스트 인프라 및 핵심 테스트 | 6 |

---

### Task 15: 보안 수정 (2026-02-14)

**변경 사항:**
- Zod 입력 검증 스키마 추가 (`src/lib/validations/`)
  - `experience.ts`: 경험카드 필드 화이트리스트 (user_id/id 주입 방지)
  - `cover-letter.ts`: 자소서 CRUD 검증
  - `generate.ts`: 생성 요청 검증 (UUID, 길이 제한)
  - `payment.ts`: 결제 금액↔크레딧 매핑 검증
- 모든 API 라우트에 Zod 스키마 적용
- `cover-letters/[id]` GET/PUT에 인증 + 소유권 검증 추가
- `generate` API에 경험카드 소유권 + 자소서 소유권 검증 추가
- `payment/confirm`에 금액↔크레딧 매핑 검증 추가
- Atomic 크레딧 RPC 함수 추가 (`add_credits`, `use_credit`) - race condition 방지
- `generate` 라우트 크레딧 차감을 RPC `use_credit`으로 변경

### Task 16: 테스트 인프라 및 핵심 테스트 (2026-02-14)

**변경 사항:**
- Vitest + @testing-library/react + jsdom 테스트 인프라 구축
- `vitest.config.ts`: React 플러그인, jsdom 환경, @ 별칭
- `src/tests/setup.ts`: jest-dom matcher 설정
- `src/tests/mocks/supabase.ts`: Supabase 모킹 헬퍼
- 프롬프트 빌더 단위 테스트 (7개): 스킬 감지, 프롬프트 구성 검증
- 결제 검증 테스트 (4개): 금액-크레딧 매핑, 부정 결제 방지
- 경험카드 검증 테스트 (3개): 필드 화이트리스트, 필수값 검증

**검증 체크리스트:**
- [x] `npm test` 전체 통과 (14/14)
- [x] `npm run build` 성공
- [x] 결제 금액↔크레딧 매핑 검증 테스트 통과
- [x] 모든 API에 Zod 검증 적용
- [x] cover-letters/[id] 인증 + 소유권 검증 추가
- [x] generate API 경험카드 소유권 검증 추가
- [x] 크레딧 atomic 차감 RPC 함수 추가
- [x] experience API 필드 화이트리스트 적용
