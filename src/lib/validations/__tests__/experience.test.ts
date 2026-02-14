import { describe, it, expect } from "vitest";
import { createExperienceCardSchema } from "../experience";

describe("createExperienceCardSchema", () => {
  it("유효한 데이터 통과", () => {
    const result = createExperienceCardSchema.safeParse({
      title: "테스트 경험",
      customer_primary: "고객 A",
    });
    expect(result.success).toBe(true);
  });

  it("title 없으면 실패", () => {
    const result = createExperienceCardSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("허용되지 않은 필드 무시", () => {
    const result = createExperienceCardSchema.safeParse({
      title: "테스트",
      user_id: "hacker-id",
      id: "fake-id",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("user_id");
      expect(result.data).not.toHaveProperty("id");
    }
  });
});
