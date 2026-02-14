import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/supabase/auth";
import { Clock, Copy, Puzzle, ClipboardList, MessageSquare, Sparkles } from "lucide-react";
import { QuoteSplash } from "@/components/home/quote-splash";

export default async function HomePage() {
  const user = await getUser();
  return (
    <QuoteSplash>
    <div>
      {/* Hero */}
      <section className="bg-blue-50 dark:bg-slate-900 py-20 sm:py-28">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-foreground">
            마감은 내일인데,<br />자소서가 안 써지나요?
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            경험만 정리하면, AI가 논리적인 자소서 초안을 만들어 드려요
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            {user ? (
              <>
                <Link href="/generate">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg shadow-blue-500/25 px-8 text-base">
                    자소서 생성하기
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button size="lg" variant="outline" className="px-8 text-base">
                    대시보드로 이동
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/signup">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg shadow-blue-500/25 px-8 text-base">
                    무료로 시작하기
                  </Button>
                </Link>
                <p className="text-sm text-muted-foreground">3분이면 첫 자소서 완성</p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 공감 섹션 */}
      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">이런 고민, 해보셨죠?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Clock, text: "빈 화면만 30분째 보는 중" },
              { icon: Copy, text: "다 비슷하게 쓴 것 같은 불안감" },
              { icon: Puzzle, text: "내 경험을 어떻게 녹여야 할지 모르겠다" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="group rounded-xl border bg-card p-6 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Icon className="size-6" />
                </div>
                <p className="font-medium text-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3단계 사용법 */}
      <section className="bg-muted/50 py-20 sm:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">3단계면 끝나요</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: 1,
                icon: ClipboardList,
                title: "경험 정리",
                desc: "구조화된 프레임워크로 나의 경험을 체계적으로 정리하세요",
              },
              {
                step: 2,
                icon: MessageSquare,
                title: "질문 입력",
                desc: "지원 회사, 직무, 자소서 질문을 입력하고 경험을 선택하세요",
              },
              {
                step: 3,
                icon: Sparkles,
                title: "AI 생성",
                desc: "AI가 경험 기반으로 논리적인 자소서 초안을 바로 만들어 드려요",
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white text-lg font-bold dark:bg-blue-500">
                  {step}
                </div>
                <div className="mx-auto flex h-10 w-10 items-center justify-center text-blue-600 dark:text-blue-400">
                  <Icon className="size-6" />
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-2xl">
          <h2 className="text-3xl font-bold">지금 바로 시작하세요</h2>
          <p className="text-muted-foreground">
            {user
              ? "자소서 생성을 시작해보세요."
              : "가입 즉시 무료 크레딧 3개가 제공됩니다."}
          </p>
          {user ? (
            <Link href="/generate">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg shadow-blue-500/25 px-8 text-base">
                자소서 생성하기
              </Button>
            </Link>
          ) : (
            <Link href="/auth/signup">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg shadow-blue-500/25 px-8 text-base">
                무료로 시작하기
              </Button>
            </Link>
          )}
        </div>
      </section>
    </div>
    </QuoteSplash>
  );
}
