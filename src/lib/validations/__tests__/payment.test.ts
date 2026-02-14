import { describe, it, expect } from "vitest";
import { paymentConfirmSchema, CREDIT_PRICE_MAP } from "../payment";

describe("paymentConfirmSchema", () => {
  it("올바른 금액-크레딧 매핑 통과", () => {
    const result = paymentConfirmSchema.safeParse({
      paymentKey: "pk_test_123",
      orderId: "order_123",
      amount: "7900",
      credits: "5",
    });
    expect(result.success).toBe(true);
  });

  it("금액 불일치 시 실패", () => {
    const result = paymentConfirmSchema.safeParse({
      paymentKey: "pk_test_123",
      orderId: "order_123",
      amount: "100",
      credits: "10",
    });
    expect(result.success).toBe(false);
  });

  it("존재하지 않는 크레딧 수 실패", () => {
    const result = paymentConfirmSchema.safeParse({
      paymentKey: "pk_test_123",
      orderId: "order_123",
      amount: "9999",
      credits: "99",
    });
    expect(result.success).toBe(false);
  });
});

describe("CREDIT_PRICE_MAP", () => {
  it("3가지 요금제 존재", () => {
    expect(Object.keys(CREDIT_PRICE_MAP)).toHaveLength(3);
    expect(CREDIT_PRICE_MAP[1]).toBe(1900);
    expect(CREDIT_PRICE_MAP[5]).toBe(7900);
    expect(CREDIT_PRICE_MAP[10]).toBe(13900);
  });
});
