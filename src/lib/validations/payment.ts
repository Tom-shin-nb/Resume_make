import { z } from "zod/v4";

export const CREDIT_PRICE_MAP: Record<number, number> = {
  1: 1900,
  5: 7900,
  10: 13900,
};

export const paymentConfirmSchema = z.object({
  paymentKey: z.string().min(1),
  orderId: z.string().min(1),
  amount: z.string().min(1),
  credits: z.string().min(1),
}).transform((data) => ({
  paymentKey: data.paymentKey,
  orderId: data.orderId,
  amount: Number(data.amount),
  credits: Number(data.credits),
})).refine((data) => {
  const expectedAmount = CREDIT_PRICE_MAP[data.credits];
  return expectedAmount !== undefined && expectedAmount === data.amount;
}, { message: "결제 금액이 일치하지 않습니다." });
