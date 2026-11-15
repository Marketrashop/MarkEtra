import { z } from "zod";
import { DepositMethodType } from "../../../generated/prisma/client";

export const depositMethodSchema = z.object({
  type: z.nativeEnum(DepositMethodType).default(DepositMethodType.CRYPTO),
  name: z.string().trim().min(2).max(100),
  symbol: z.string().trim().min(2).max(20),
  network: z.string().trim().min(2).max(100),
  walletAddress: z.string().trim().optional().default(""),
  rate: z.coerce.number().positive().max(1).default(1),
  minimumAmount: z.coerce.number().positive().default(20),
  maximumAmount: z.preprocess((value) => value === "" ? null : value, z.coerce.number().positive().nullable().optional()),
  displayOrder: z.coerce.number().int().min(0),
  isActive: z.boolean().default(true),
  iconKey: z.string().nullable().optional(),
  qrCodeKey: z.string().nullable().optional(),
}).superRefine((data, ctx) => {
  if (data.type === "GIFT_CARD" && data.network.trim().toUpperCase() !== "USD") {
    ctx.addIssue({ code: "custom", path: ["network"], message: "Gift cards must be USD-denominated in this release." });
  }
  if (data.type === "CRYPTO" && data.walletAddress.length < 10) {
    ctx.addIssue({ code: "custom", path: ["walletAddress"], message: "A valid wallet address is required." });
  }
  if (data.maximumAmount != null && data.maximumAmount < data.minimumAmount) {
    ctx.addIssue({ code: "custom", path: ["maximumAmount"], message: "Maximum amount must be greater than the minimum." });
  }
});

export type DepositMethodInput = z.infer<typeof depositMethodSchema>;
