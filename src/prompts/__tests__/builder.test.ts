import { describe, it, expect } from "vitest";
import { buildPrompt, detectSkill } from "../builder";

describe("detectSkill", () => {
  it("지원동기 키워드 감지", () => {
    const skill = detectSkill("지원동기를 작성해주세요");
    expect(skill).not.toBeNull();
    expect(skill!.name).toBe("지원동기");
  });

  it("매칭 안되면 null", () => {
    expect(detectSkill("아무 질문")).toBeNull();
  });

  it("협업 키워드 감지", () => {
    const skill = detectSkill("팀 프로젝트 경험");
    expect(skill).not.toBeNull();
    expect(skill!.name).toBe("협업경험");
  });
});

describe("buildPrompt", () => {
  const mockCard = {
    id: "card-1",
    user_id: "user-1",
    title: "마케팅 프로젝트",
    customer_primary: "고객사 A",
    customer_secondary: "",
    customer_tertiary: "",
    company: "매출 30% 하락 상황",
    competition: "",
    product: "매출 15% 회복",
    place: "",
    price: "",
    promotion: "",
    tags: [],
    created_at: "",
    updated_at: "",
  };

  it("systemPrompt에 기본 룰 포함", () => {
    const { systemPrompt } = buildPrompt({
      companyName: "삼성",
      position: "마케팅",
      question: "지원동기",
      experienceCards: [mockCard],
    });
    expect(systemPrompt).toContain("자기소개서 작성 전문가");
    expect(systemPrompt).toContain("경험카드에 작성된 실제 경험");
  });

  it("userPrompt에 회사명/직무 포함", () => {
    const { userPrompt } = buildPrompt({
      companyName: "삼성",
      position: "마케팅",
      question: "지원동기",
      experienceCards: [mockCard],
    });
    expect(userPrompt).toContain("삼성");
    expect(userPrompt).toContain("마케팅");
  });

  it("maxLength 지정 시 포맷 룰에 포함", () => {
    const { systemPrompt } = buildPrompt({
      companyName: "삼성",
      position: "마케팅",
      question: "자유 질문",
      experienceCards: [mockCard],
      maxLength: 500,
    });
    expect(systemPrompt).toContain("500자");
  });

  it("경험카드 내용이 userPrompt에 포함", () => {
    const { userPrompt } = buildPrompt({
      companyName: "삼성",
      position: "마케팅",
      question: "성과",
      experienceCards: [mockCard],
    });
    expect(userPrompt).toContain("마케팅 프로젝트");
    expect(userPrompt).toContain("매출 15% 회복");
  });
});
