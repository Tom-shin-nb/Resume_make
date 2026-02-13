# 자소서 AI 초안 작성 서비스 설계문서

## 개요

사용자가 3C4P 프레임워크 기반 경험카드를 작성하면, AI가 자소서 항목별 스킬 룰을 적용하여 논리적인 자소서 초안을 생성하는 웹 서비스.

## 타겟 사용자

모든 구직자 (신입 ~ 경력직)

## 수익 모델

- 회원가입 시 무료 크레딧 3개 지급
- 이후 건당 결제 또는 구독제 (MVP에서는 건당 결제 우선)

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트/백엔드 | Next.js 14 (App Router) + TypeScript |
| 스타일링 | Tailwind CSS + shadcn/ui |
| DB/인증 | Supabase (PostgreSQL + Auth + RLS) |
| AI | Google Gemini API |
| 결제 | Toss Payments |
| 배포 | Vercel |

## 아키텍처

```
┌─────────────────────────────────────────────┐
│              Next.js App (Vercel)            │
│  ┌──────────┐ ┌──────────┐ ┌──────────────┐ │
│  │ 랜딩페이지│ │경험카드   │ │ 자소서 생성  │ │
│  │ + 인증   │ │ 관리     │ │ + 결과 편집  │ │
│  └──────────┘ └──────────┘ └──────────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌──────────────┐ │
│  │ 결제/구독 │ │마이페이지 │ │ API Routes  │ │
│  └──────────┘ └──────────┘ └──────────────┘ │
└─────────────┬───────────────┬───────────────┘
              │               │
     ┌────────▼──┐    ┌──────▼──────┐
     │ Supabase  │    │ Gemini API  │
     │ (DB/Auth) │    │ (AI 생성)   │
     └───────────┘    └─────────────┘
              │
     ┌────────▼──────┐
     │Toss Payments  │
     └───────────────┘
```

## 사용자 플로우

1. 회원가입 → 크레딧 3개 지급
2. 경험카드 작성 (3C4P 프레임워크)
3. 자소서 생성 요청 (회사/직무 + 자소서 항목 + 경험카드 선택)
4. AI가 What-Why-How 프레임으로 초안 생성 (항목별 스킬 룰 적용)
5. 결과 확인 + 편집 (크레딧 1개 차감)
6. 크레딧 소진 시 → 결제

## 데이터 모델

### users
- id, email, name, credits (기본 3), plan (free/subscribe), created_at

### experience_cards (3C4P)
- id, user_id, title
- **3C**: customer_primary, customer_secondary, customer_tertiary, company, competition
- **4P**: product, place, price, promotion
- tags[], created_at, updated_at

### cover_letters
- id, user_id, company_name, position, status (draft/completed), created_at, updated_at

### cover_letter_items
- id, cover_letter_id, question, experience_card_ids[], generated_content, edited_content, order

### payments
- id, user_id, type (subscription/one_time), amount, status, toss_payment_key, created_at

## 프롬프트/룰 모듈 구조

```
src/prompts/
  rules/                        # 공통 작성 룰
    base-rules.ts               # 3C4P 기본 원칙 (형용사 제거, 논리구조 등)
    what-why-how.ts             # What-Why-How 프레임 룰
    formatting.ts               # 글자수, 문단 구성 등 포맷 룰
  skills/                       # 자소서 항목별 스킬
    motivation.ts               # 지원동기
    growth.ts                   # 성장과정
    strengths-weaknesses.ts     # 장단점
    teamwork.ts                 # 협업/팀워크 경험
    challenge.ts                # 어려움 극복 경험
    achievement.ts              # 성과/성취 경험
    career-vision.ts            # 입사 후 포부
    personality.ts              # 성격/가치관
  builder.ts                    # 룰 + 스킬 조합 → 최종 프롬프트 생성
  types.ts                      # 타입 정의
```

### 동작 방식

1. 사용자가 자소서 질문 입력
2. 키워드 분석 → 해당 스킬 파일 로드 (예: "지원동기" → motivation.ts)
3. builder.ts가 base-rules + 해당 skill 조합 → Gemini API에 전송
4. 3C4P 원칙 적용된 자소서 초안 반환

### 3C4P 작성 원칙 (base-rules)

- 경험에만 집중: 자신의 경험에서 뽑아낸 내용만 작성
- 형용사 제거: 수식어 모두 제거
- 논리 구조: 블록식 논리 구조
- 3C4P로 설명 안 되는 내용 제거

### 3C (Customer, Company, Competition)

- **Customer**: 1차 고객(돈 지불), 2차 고객(협력 부서), 3차 고객(상사/동료)
- **Company**: 당시 상황, 팀 목표, 문제점, 기회
- **Competition**: 경쟁 분석, 차별화 방법

### 4P (Product, Place, Price, Promotion)

- **Product**: 성과/결과물
- **Place**: 문제 해결 포인트
- **Price**: 비용 절감, 시간 단축 등 효율성 개선
- **Promotion**: 설득/의사소통 과정

## 페이지 구성

```
/                     → 랜딩페이지 (서비스 소개 + CTA)
/auth/login           → 로그인
/auth/signup          → 회원가입
/dashboard            → 대시보드 (자소서 목록 + 크레딧 현황)
/experience           → 경험카드 목록/관리
/experience/new       → 경험카드 작성 (3C4P 폼)
/experience/[id]      → 경험카드 수정
/generate             → 자소서 생성
/generate/[id]        → 생성 결과 확인 + 편집
/pricing              → 요금제 안내
/payment              → 결제
/mypage               → 마이페이지
```

## 에러 처리 및 보안

- 크레딧 차감: AI 생성 성공 시에만 차감
- Rate Limiting: API Routes에 요청 제한
- 인증: Supabase Auth + RLS
- API Key: 서버 사이드 환경변수에서만 사용
- 입력 검증: 길이 제한 및 sanitize

## MVP 범위

### v1.0 (MVP)
- 회원가입/로그인 + 크레딧 시스템
- 경험카드 CRUD (3C4P)
- 자소서 생성 (항목별 스킬 + Gemini)
- 생성 결과 편집/저장
- 건당 결제 (Toss Payments)

### v1.1 (후속)
- 구독제 결제
- PDF 내보내기
- 경험카드 태그 기반 추천
- 자소서 첨삭/피드백 기능
