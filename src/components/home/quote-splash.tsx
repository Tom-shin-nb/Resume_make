"use client";

import { useEffect, useState, useCallback } from "react";

const quotes = [
  { text: "글을 쓴다는 것은, 자신을 발견하는 과정이다.", author: "William Zinsser" },
  { text: "시작이 반이다.", author: "Aristotle" },
  { text: "완벽을 기다리지 마라. 완성을 향해 나아가라.", author: "Winston Churchill" },
  { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "가장 큰 위험은 아무런 위험도 감수하지 않는 것이다.", author: "Mark Zuckerberg" },
  { text: "매일 조금씩 나아지면 된다. 그게 전부다.", author: "Elon Musk" },
  { text: "꿈을 크게 가지되, 시작은 작게 하라.", author: "Jeff Bezos" },
  { text: "할 수 있다고 믿는 사람이 결국 해내는 사람이다.", author: "Eleanor Roosevelt" },
  { text: "오늘 할 수 있는 일을 내일로 미루지 마라.", author: "Benjamin Franklin" },
  { text: "작은 기회로부터 종종 위대한 업적이 시작된다.", author: "Demosthenes" },
  { text: "노력은 배신하지 않는다.", author: "Bruce Lee" },
  { text: "준비된 자에게 기회는 반드시 온다.", author: "Louis Pasteur" },
];

export function QuoteSplash({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState<boolean | null>(null);
  const [displayed, setDisplayed] = useState("");
  const [fadeOut, setFadeOut] = useState(false);
  const [quote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

  useEffect(() => {
    const seen = sessionStorage.getItem("quote-seen");
    setShow(!seen);
    if (seen) return;
  }, []);

  const finishSplash = useCallback(() => {
    setFadeOut(true);
    setTimeout(() => {
      sessionStorage.setItem("quote-seen", "1");
      setShow(false);
    }, 800);
  }, []);

  // Typing effect
  useEffect(() => {
    if (!show) return;
    const fullText = quote.text;
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setDisplayed(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(timer);
        setTimeout(finishSplash, 1200);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [show, quote.text, finishSplash]);

  // Not yet determined (SSR or first render)
  if (show === null) {
    return <div className="opacity-0">{children}</div>;
  }

  if (!show) {
    return <>{children}</>;
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white dark:from-slate-900 dark:to-slate-950 transition-opacity duration-700 ${
          fadeOut ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="max-w-2xl px-6 text-center">
          <p className="text-xl sm:text-2xl font-medium text-foreground leading-relaxed whitespace-nowrap">
            &ldquo;{displayed}
            <span className="animate-pulse">|</span>&rdquo;
          </p>
          {quote.author && (
            <p
              className={`mt-4 text-sm text-muted-foreground transition-opacity duration-500 ${
                displayed.length === quote.text.length ? "opacity-100" : "opacity-0"
              }`}
            >
              &mdash; {quote.author}
            </p>
          )}
        </div>
      </div>
      <div className="opacity-0">{children}</div>
    </>
  );
}
