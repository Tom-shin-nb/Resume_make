export type UserPlan = "free" | "subscribe";
export type CoverLetterStatus = "draft" | "completed";
export type PaymentType = "subscription" | "one_time";
export type PaymentStatus = "pending" | "completed" | "failed" | "cancelled";

export interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  plan: UserPlan;
  created_at: string;
}

export interface ExperienceCard {
  id: string;
  user_id: string;
  title: string;
  customer_primary: string;
  customer_secondary: string;
  customer_tertiary: string;
  company: string;
  competition: string;
  product: string;
  place: string;
  price: string;
  promotion: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CoverLetter {
  id: string;
  user_id: string;
  company_name: string;
  position: string;
  status: CoverLetterStatus;
  created_at: string;
  updated_at: string;
}

export interface CoverLetterItem {
  id: string;
  cover_letter_id: string;
  question: string;
  experience_card_ids: string[];
  generated_content: string | null;
  edited_content: string | null;
  order: number;
}

export interface Payment {
  id: string;
  user_id: string;
  type: PaymentType;
  amount: number;
  status: PaymentStatus;
  toss_payment_key: string | null;
  created_at: string;
}
