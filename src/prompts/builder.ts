import type { Skill, GenerationInput, PromptResult } from "./types";
import type { ExperienceCard } from "@/lib/types/database";
import { baseRulesText } from "./rules/base-rules";
import { whatWhyHowRule } from "./rules/what-why-how";
import { getFormattingRules } from "./rules/formatting";
import { motivationSkill } from "./skills/motivation";
import { growthSkill } from "./skills/growth";
import { strengthsWeaknessesSkill } from "./skills/strengths-weaknesses";
import { teamworkSkill } from "./skills/teamwork";
import { challengeSkill } from "./skills/challenge";
import { achievementSkill } from "./skills/achievement";
import { careerVisionSkill } from "./skills/career-vision";
import { personalitySkill } from "./skills/personality";

const allSkills: Skill[] = [
  motivationSkill,
  growthSkill,
  strengthsWeaknessesSkill,
  teamworkSkill,
  challengeSkill,
  achievementSkill,
  careerVisionSkill,
  personalitySkill,
];

export function detectSkill(question: string): Skill | null {
  for (const skill of allSkills) {
    if (skill.keywords.some((kw) => question.includes(kw))) {
      return skill;
    }
  }
  return null;
}

function formatExperienceCard(card: ExperienceCard): string {
  const sections = [
    `## ${card.title}`,
    card.customer_primary && `- 1차 고객: ${card.customer_primary}`,
    card.customer_secondary && `- 2차 고객: ${card.customer_secondary}`,
    card.customer_tertiary && `- 3차 고객: ${card.customer_tertiary}`,
    card.company && `- 당시 상황/목표: ${card.company}`,
    card.competition && `- 경쟁/차별화: ${card.competition}`,
    card.product && `- 성과: ${card.product}`,
    card.place && `- 해결 포인트: ${card.place}`,
    card.price && `- 효율성 개선: ${card.price}`,
    card.promotion && `- 설득/소통: ${card.promotion}`,
  ];
  return sections.filter(Boolean).join("\n");
}

export function buildPrompt(input: GenerationInput): PromptResult {
  const skill = detectSkill(input.question);

  const systemParts = [
    "당신은 자기소개서 작성 전문가입니다.",
    "",
    "## 기본 작성 원칙",
    baseRulesText,
    "",
    whatWhyHowRule,
    "",
    "## 포맷 규칙",
    getFormattingRules(input.maxLength),
  ];

  if (skill) {
    systemParts.push(
      "",
      `## 항목별 스킬: ${skill.name}`,
      skill.rules.map((r, i) => `${i + 1}. ${r}`).join("\n"),
      "",
      `강조할 3C4P 영역: ${skill.focusAreas.join(", ")}`,
    );
  }

  const experienceText = input.experienceCards
    .map(formatExperienceCard)
    .join("\n\n---\n\n");

  const userPrompt = [
    `지원회사: ${input.companyName}`,
    `지원직무: ${input.position}`,
    `자소서 질문: ${input.question}`,
    "",
    "## 사용할 경험카드",
    experienceText,
    "",
    "위 경험카드를 바탕으로 자소서 항목을 작성해주세요.",
  ].join("\n");

  return {
    systemPrompt: systemParts.join("\n"),
    userPrompt,
  };
}
