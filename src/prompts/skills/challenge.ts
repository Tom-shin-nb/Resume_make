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
