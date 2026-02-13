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
