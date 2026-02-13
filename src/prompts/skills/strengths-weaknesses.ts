import type { Skill } from "../types";

export const strengthsWeaknessesSkill: Skill = {
  name: "장단점",
  keywords: ["장단점", "장점", "단점", "강점", "약점", "성격의 장단점"],
  description: "성격의 장단점을 경험 기반으로 작성하는 스킬",
  rules: [
    "장점은 구체적 경험과 성과로 증명할 것",
    "단점은 인식 과정과 극복 노력을 함께 서술할 것",
    "직무 관련성이 높은 장단점을 선택할 것",
  ],
  focusAreas: ["product", "place", "promotion"],
};
