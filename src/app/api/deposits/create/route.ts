import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { Prisma } from "../../../../../generated/prisma/client";

import { requireUser } from "@/lib/auth/user";
import { consumeAuthRateLimit } from "@/lib/auth/rate-limit";
import { prisma } from "@/lib/prisma";
import { encryptGiftCardSecret, hashGiftCardCode, normalizeGiftCardInput } from "@/lib/gift-card";

type CreateDepositBody = {
  amount?: number;
  depositMethodId: string;
  receiptUrl?: string;
  faceValue?: number;
  giftCardCode?: string;
  giftCardPin?: string;
};

function unauthorizedResponse() {
  return NextResponse.json({ success: false, error: "Session Timeout. Please login again." }, { status: 401 });
}

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json() as CreateDepositBody;
    if (!body.depositMethodId) {
      return NextResponse.json({ success: false, error: "A deposit method is required." }, { status: 400 });
    }

    const method = await prisma.depositMethod.findUnique({ where: { id: body.depositMethodId } });
    if (!method || !method.isActive) {
      return NextResponse.json({ success: false, error: "Deposit method is unavailable." }, { status: 404 });
    }

    const isGiftCard = method.type === "GIFT_CARD";
    if (isGiftCard) {
      const limit = await consumeAuthRateLimit({ type: "GIFT_CARD_SUBMISSION", identifier: session.user.id, userId: session.user.id });
      if (!limit.allowed) return NextResponse.json({ success: false, error: "You have reached the gift card submission limit. Please try again later.", retryAt: limit.retryAt?.toISOString() ?? null }, { status: 429 });
    }
    if (isGiftCard && body.receiptUrl != null && typeof body.receiptUrl !== "string") {
      return NextResponse.json({ success: false, error: "The gift card image is invalid." }, { status: 400 });
    }
    if (isGiftCard && (!Number.isFinite(body.faceValue) || !body.faceValue || body.faceValue <= 0 || !body.giftCardCode?.trim())) {
      return NextResponse.json({ success: false, error: "Gift card face value and code are required." }, { status: 400 });
    }
    if (!isGiftCard && (!body.receiptUrl || typeof body.amount !== "number" || !Number.isFinite(body.amount) || body.amount <= 0)) {
      return NextResponse.json({ success: false, error: "A valid amount and payment receipt are required." }, { status: 400 });
    }

    const faceValue = isGiftCard ? new Prisma.Decimal(body.faceValue!) : null;
    const amount = isGiftCard
      ? faceValue!.mul(method.rate).toDecimalPlaces(2)
      : new Prisma.Decimal(body.amount!);
    const amountForLimits = isGiftCard ? faceValue! : amount;

    if (amountForLimits.lessThan(method.minimumAmount)) {
      return NextResponse.json({ success: false, error: `Minimum amount is $${method.minimumAmount.toString()}.` }, { status: 400 });
    }
    if (method.maximumAmount && amountForLimits.greaterThan(method.maximumAmount)) {
      return NextResponse.json({ success: false, error: `Maximum amount is $${method.maximumAmount.toString()}.` }, { status: 400 });
    }

    let giftCardCodeHash: string | null = null;
    let giftCardCodeEnc: string | null = null;
    let giftCardPinEnc: string | null = null;
    if (isGiftCard) {
      const rawCode = body.giftCardCode!.trim();
      const normalizedCode = normalizeGiftCardInput(rawCode);
      if (normalizedCode.length < 4 || normalizedCode.length > 100) return NextResponse.json({ success: false, error: "The gift card code is invalid." }, { status: 400 });
      giftCardCodeHash = hashGiftCardCode(rawCode);
      const duplicate = await prisma.deposit.findUnique({ where: { giftCardCodeHash }, select: { id: true } });
      if (duplicate) return NextResponse.json({ success: false, error: "This gift card has already been submitted." }, { status: 409 });
      giftCardCodeEnc = encryptGiftCardSecret(rawCode);
      giftCardPinEnc = body.giftCardPin?.trim() ? encryptGiftCardSecret(body.giftCardPin.trim()) : null;
    }

    const reference = `DEP-${Date.now()}-${randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
    const deposit = await prisma.deposit.create({
      data: {
        userId: session.user.id,
        depositMethodId: method.id,
        amount,
        faceValue,
        giftCardCodeHash,
        giftCardCodeEnc,
        giftCardPinEnc,
        receiptUrl: isGiftCard ? body.receiptUrl ?? null : body.receiptUrl,
        reference,
        status: "PENDING",
      },
      select: {
        id: true,
        amount: true,
        faceValue: true,
        reference: true,
        status: true,
        createdAt: true,
        depositMethod: { select: { id: true, name: true, symbol: true, type: true } },
      },
    });

    return NextResponse.json({ success: true, data: deposit }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ success: false, error: "This gift card has already been submitted." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return unauthorizedResponse();
    console.error("Create deposit error:", error);
    return NextResponse.json({ success: false, error: "Unable to create deposit." }, { status: 500 });
  }
}
