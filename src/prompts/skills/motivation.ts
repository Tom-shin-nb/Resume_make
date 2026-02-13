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
