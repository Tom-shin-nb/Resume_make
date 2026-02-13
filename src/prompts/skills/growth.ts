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
