import { NextResponse } from "next/server";

import { Prisma } from "../../../../../../../generated/prisma/client";

import {
  requireAdmin,
} from "@/lib/auth/admin";

import {
  prisma,
} from "@/lib/prisma";

import {
  buildOrderPaymentApprovedEmail,
  sendMail,
} from "@/mail";

import {
  MAIL_CONFIG,
} from "@/mail/config";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function unauthorizedResponse() {
  return NextResponse.json(
    {
      success: false,
      error:
        "Session Timeout. Please login again.",
    },
    {
      status: 401,
    },
  );
}

function forbiddenResponse() {
  return NextResponse.json(
    {
      success: false,
      error:
        "Admin access required.",
    },
    {
      status: 403,
    },
  );
}

function handleAuthError(
  error: unknown,
) {
  if (
    error instanceof Error &&
    error.message ===
      "UNAUTHENTICATED"
  ) {
    return unauthorizedResponse();
  }

  if (
    error instanceof Error &&
    error.message ===
      "FORBIDDEN"
  ) {
    return forbiddenResponse();
  }

  return null;
}

export async function POST(
  _request: Request,
  {
    params,
  }: RouteContext,
) {
  try {
    const session =
      await requireAdmin();

    const { id } =
      await params;

const order =
  await prisma.order.findUnique({
    where: {
      id,
    },

    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          email: true,
        },
      },

      cryptoDeposit: { select: { id: true, status: true } },
      giftCardDeposit: { select: { id: true, status: true, amount: true } },
    },
  });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Order not found.",
        },
        {
          status: 404,
        },
      );
    }

    if (order.paymentMethod !== "CRYPTO" && order.paymentMethod !== "GIFT_CARD") {
      return NextResponse.json(
        {
          success: false,
          error: "Only manual payment orders require payment approval.",
        },
        {
          status: 400,
        },
      );
    }

    if (
      order.paymentStatus !==
      "PENDING"
    ) {

if (
  order.status ===
  "CANCELLED"
) {
  return NextResponse.json(
    {
      success: false,
      error:
        "This order has already been cancelled and cannot be approved.",
    },
    {
      status: 409,
    },
  );
}
      return NextResponse.json(
        {
          success: false,
          error:
            "Order payment has already been reviewed.",
        },
        {
          status: 409,
        },
      );
    }

    const linkedDeposit = order.paymentMethod === "GIFT_CARD" ? order.giftCardDeposit : order.cryptoDeposit;
    if (!linkedDeposit) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Crypto payment record not found for this order.",
        },
        {
          status: 409,
        },
      );
    }

    if (linkedDeposit.status !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          error:
            "The linked crypto payment has already been reviewed.",
        },
        {
          status: 409,
        },
      );
    }

const approveManualPaymentOrder = async () =>
  prisma.$transaction(
    async (tx) => {
      const currentOrder =
        await tx.order.findUnique({
          where: {
            id,
          },

          select: {
            id: true,
            paymentMethod: true,
            paymentStatus: true,
            status: true,
            cryptoDepositId: true,
            giftCardDepositId: true,
            total: true,

            items: {
              select: {
                id: true,
                quantity: true,
                variantSizeId: true,
                stockQuantity: true,
                preorderQuantity: true,
              },
            },
          },
        });

      if (!currentOrder) {
        throw new Error(
          "ORDER_NOT_FOUND",
        );
      }

      if (currentOrder.paymentMethod !== "CRYPTO" && currentOrder.paymentMethod !== "GIFT_CARD") {
        throw new Error("NOT_MANUAL_PAYMENT_ORDER");
      }

      if (
        currentOrder.paymentStatus !==
        "PENDING"
      ) {
        throw new Error(
          "ORDER_ALREADY_REVIEWED",
        );
      }

      if (
        currentOrder.status ===
        "CANCELLED"
      ) {
        throw new Error(
          "ORDER_CANCELLED",
        );
      }

      if (
        currentOrder.status !==
        "PENDING"
      ) {
        throw new Error(
          "ORDER_STATUS_NOT_APPROVABLE",
        );
      }

      const depositId = currentOrder.paymentMethod === "GIFT_CARD"
        ? currentOrder.giftCardDepositId
        : currentOrder.cryptoDepositId;
      if (!depositId) throw new Error("PAYMENT_DEPOSIT_NOT_FOUND");

      /*
       * Crypto orders do not reserve/decrement
       * inventory at checkout time.
       *
       * Approval is therefore responsible for
       * performing the exact inventory allocation
       * before the order becomes PAID.
       */
      for (const item of currentOrder.items) {
        if (
          item.quantity <= 0
        ) {
          throw new Error(
            "INVALID_ORDER_QUANTITY",
          );
        }

        if (
          item.stockQuantity !== 0 ||
          item.preorderQuantity !== 0
        ) {
          throw new Error(
            "INVENTORY_ALLOCATION_ALREADY_EXISTS",
          );
        }

        if (
          !item.variantSizeId
        ) {
          throw new Error(
            "INVENTORY_NOT_FOUND",
          );
        }

        const inventory =
          await tx.productVariantSize.findUnique({
            where: {
              id: item.variantSizeId,
            },

            select: {
              id: true,
              stock: true,
              reservedStock: true,
              allowPreorder: true,
            },
          });

        if (!inventory) {
          throw new Error(
            "INVENTORY_NOT_FOUND",
          );
        }

        const availableStock =
          Math.max(
            0,
            inventory.stock -
              inventory.reservedStock,
          );

        const stockQuantity =
          Math.min(
            item.quantity,
            availableStock,
          );

        const preorderQuantity =
          item.quantity -
          stockQuantity;

        if (
          preorderQuantity > 0 &&
          !inventory.allowPreorder
        ) {
          throw new Error(
            "INSUFFICIENT_STOCK",
          );
        }

        if (
          stockQuantity > 0 ||
          preorderQuantity > 0
        ) {
          await tx.productVariantSize.update({
            where: {
              id: inventory.id,
            },

            data: {
              ...(stockQuantity > 0
                ? {
                    stock: {
                      decrement:
                        stockQuantity,
                    },
                  }
                : {}),

              ...(preorderQuantity > 0
                ? {
                    reservedStock: {
                      increment:
                        preorderQuantity,
                    },
                  }
                : {}),
            },
          });
        }

        await tx.orderItem.update({
          where: {
            id: item.id,
          },

          data: {
            stockQuantity,
            preorderQuantity,
          },
        });
      }

      const deposit = await tx.deposit.findUnique({
        where: { id: depositId },
        select: { status: true, amount: true },
      });

      if (!deposit) throw new Error("PAYMENT_DEPOSIT_NOT_FOUND");
      if (currentOrder.paymentMethod === "GIFT_CARD" && deposit.amount.lessThan(currentOrder.total)) {
        throw new Error("GIFT_CARD_VALUE_INSUFFICIENT");
      }

      if (
        deposit.status !==
        "PENDING"
      ) {
        throw new Error(
          "CRYPTO_DEPOSIT_ALREADY_REVIEWED",
        );
      }

      await tx.deposit.update({ where: { id: depositId },

        data: {
          status:
            "APPROVED",

          reviewedAt:
            new Date(),

          reviewedById:
            session.user.id,
        },
      });

      if (currentOrder.paymentMethod === "GIFT_CARD") {
        const excess = deposit.amount.minus(currentOrder.total);
        if (excess.greaterThan(0)) {
          const wallet = await tx.wallet.findUnique({ where: { userId: order.user.id } });
          if (!wallet) throw new Error("WALLET_NOT_FOUND");
          const balanceBefore = wallet.availableBalance;
          const balanceAfter = balanceBefore.plus(excess);
          await tx.walletTransaction.create({
            data: {
              walletId: wallet.id,
              userId: order.user.id,
              adminId: session.user.id,
              depositId,
              type: "DEPOSIT",
              amount: excess,
              balanceBefore,
              balanceAfter,
              description: `Gift card balance remaining after order ${order.orderNumber}`,
            },
          });
          await tx.wallet.update({ where: { id: wallet.id }, data: { availableBalance: balanceAfter } });
          await tx.user.update({ where: { id: order.user.id }, data: { totalDeposit: { increment: excess } } });
          await tx.notification.create({
            data: {
              userId: order.user.id,
              type: "DEPOSIT_APPROVED",
              title: "Gift Card Balance Credited",
              message: `$${excess.toFixed(2)} remaining from your gift card has been credited to your MarkEtra wallet.`,
            },
          });
        }
      }

      return tx.order.update({
        where: {
          id,
        },

        data: {
          paymentStatus:
            "PAID",

          status:
            "PROCESSING",

          paidAt:
            new Date(),
        },
      });
    },

    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,

      maxWait:
        5000,

      timeout:
        15000,
    },
  );

let updatedOrder;

try {
  updatedOrder = await approveManualPaymentOrder();
} catch (error) {
  if (
    error instanceof Error &&
    "code" in error &&
    error.code === "P2034"
  ) {
    updatedOrder = await approveManualPaymentOrder();
  } else {
    throw error;
  }
}

    try {
      await prisma.notification.create({
        data: {
          userId:
            order.user.id,

          type:
            "SYSTEM",

          title:
            "Order Payment Approved",

          message:
            `Your ${order.paymentMethod === "GIFT_CARD" ? "gift card" : "crypto"} payment for order ${order.orderNumber} has been approved. Your order is now being processed.`,
        },
      });
    } catch (notificationError) {
      console.error(
        "Failed to create order approval notification:",
        notificationError,
      );
    }

    try {
      await prisma.activityLog.create({
        data: {
          adminId:
            session.user.id,

          action:
            "ORDER_PAYMENT_APPROVED",

          entity:
            "Order",

          entityId:
            order.id,

          description:
            `Approved ${order.paymentMethod === "GIFT_CARD" ? "gift card" : "crypto"} payment for order ${order.orderNumber}.`,
        },
      });
    } catch (activityError) {
      console.error(
        "Failed to create order approval activity log:",
        activityError,
      );
    }

try {
  const orderUrl =
    new URL(
      `/orders?order=${encodeURIComponent(
        order.orderNumber,
      )}`,
      MAIL_CONFIG.appUrl,
    ).toString();

  const approvalEmail =
    buildOrderPaymentApprovedEmail({
      firstName:
        order.user.firstName,

      orderNumber:
        order.orderNumber,

      total:
        order.total.toString(),

      orderUrl,
    });

  await sendMail({
    to:
      order.user.email,

    subject:
      approvalEmail.subject,

    html:
      approvalEmail.html,

    text:
      approvalEmail.text,
  });
} catch (emailError) {
  console.error(
    "Failed to send order payment approval email:",
    emailError,
  );
}

    return NextResponse.json(
      {
        success: true,

        message: `${order.paymentMethod === "GIFT_CARD" ? "Gift card" : "Crypto"} order payment approved.`,

        data: {
          id:
            updatedOrder.id,

          orderNumber:
            updatedOrder.orderNumber,

          paymentStatus:
            updatedOrder.paymentStatus,

          status:
            updatedOrder.status,

          paidAt:
            updatedOrder.paidAt,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    const authError =
      handleAuthError(error);

    if (authError) {
      return authError;
    }

    if (
      error instanceof Error
    ) {
      switch (
        error.message
      ) {

case "ORDER_CANCELLED":
  return NextResponse.json(
    {
      success: false,
      error:
        "This order has already been cancelled and cannot be approved.",
    },
    {
      status: 409,
    },
  );

case "ORDER_STATUS_NOT_APPROVABLE":
  return NextResponse.json(
    {
      success: false,
      error:
        "This order is not in a state that can be approved.",
    },
    {
      status: 409,
    },
  );

case "INVENTORY_NOT_FOUND":
  return NextResponse.json(
    {
      success: false,
      error:
        "Inventory record not found for this order.",
    },
    {
      status: 409,
    },
  );

case "INSUFFICIENT_STOCK":
  return NextResponse.json(
    {
      success: false,
      error:
        "There is insufficient stock to approve this crypto order.",
    },
    {
      status: 409,
    },
  );

case "INVALID_ORDER_QUANTITY":
  return NextResponse.json(
    {
      success: false,
      error:
        "This order contains an invalid item quantity.",
    },
    {
      status: 409,
    },
  );

case "INVENTORY_ALLOCATION_ALREADY_EXISTS":
  return NextResponse.json(
    {
      success: false,
      error:
        "Inventory has already been allocated for this order.",
    },
    {
      status: 409,
    },
  );
        case "ORDER_NOT_FOUND":
          return NextResponse.json(
            {
              success: false,
              error:
                "Order not found.",
            },
            {
              status: 404,
            },
          );

        case "NOT_MANUAL_PAYMENT_ORDER":
        case "NOT_CRYPTO_ORDER":
          return NextResponse.json(
            {
              success: false,
              error:
                "Only crypto orders require payment approval.",
            },
            {
              status: 400,
            },
          );

        case "ORDER_ALREADY_REVIEWED":
          return NextResponse.json(
            {
              success: false,
              error:
                "Order payment has already been reviewed.",
            },
            {
              status: 409,
            },
          );

        case "PAYMENT_DEPOSIT_NOT_FOUND":
        case "CRYPTO_DEPOSIT_NOT_FOUND":
          return NextResponse.json(
            {
              success: false,
              error:
                "Crypto payment record not found.",
            },
            {
              status: 409,
            },
          );

        case "GIFT_CARD_VALUE_INSUFFICIENT":
          return NextResponse.json({ success: false, error: "Gift card value is below the order total." }, { status: 409 });

        case "CRYPTO_DEPOSIT_ALREADY_REVIEWED":
          return NextResponse.json(
            {
              success: false,
              error:
                "The linked crypto payment has already been reviewed.",
            },
            {
              status: 409,
            },
          );

        default:
          break;
      }
    }

    console.error(
      "Admin crypto order approval error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to approve order payment.",
      },
      {
        status: 500,
      },
    );
  }
}