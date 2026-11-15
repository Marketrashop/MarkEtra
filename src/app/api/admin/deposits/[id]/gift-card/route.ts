import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import { decryptGiftCardSecret } from "@/lib/gift-card";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const deposit = await prisma.deposit.findUnique({
      where: { id },
      select: { id: true, giftCardCodeEnc: true, giftCardPinEnc: true, depositMethod: { select: { type: true, name: true } } },
    });
    if (!deposit) return NextResponse.json({ success: false, error: "Deposit not found." }, { status: 404 });
    if (deposit.depositMethod.type !== "GIFT_CARD" || !deposit.giftCardCodeEnc) return NextResponse.json({ success: false, error: "Gift card details are unavailable." }, { status: 404 });

    await prisma.activityLog.create({
      data: {
        adminId: admin.user.id,
        action: "GIFT_CARD_DETAILS_REVEALED",
        entity: "Deposit",
        entityId: deposit.id,
        description: `Admin revealed gift card credentials for deposit ${deposit.id}.`,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        brand: deposit.depositMethod.name,
        code: decryptGiftCardSecret(deposit.giftCardCodeEnc),
        pin: deposit.giftCardPinEnc ? decryptGiftCardSecret(deposit.giftCardPinEnc) : null,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ success: false, error: "Session Timeout. Please login again." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
    console.error("Gift card reveal error:", error);
    return NextResponse.json({ success: false, error: "Unable to reveal gift card details." }, { status: 500 });
  }
}
