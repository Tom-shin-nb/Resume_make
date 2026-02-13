import type { ExperienceCard } from "@/lib/types/database";

export interface Skill {
  name: string;
  keywords: string[];
  description: string;
  rules: string[];
  focusAreas: string[];
}

export interface GenerationInput {
  companyName: string;
  position: string;
  question: string;
  experienceCards: ExperienceCard[];
  maxLength?: number;
}

export interface PromptResult {
  systemPrompt: string;
  userPrompt: string;
}
