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
