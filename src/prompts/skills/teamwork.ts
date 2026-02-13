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
