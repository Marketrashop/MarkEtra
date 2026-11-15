
"use client";

import { useMemo } from "react";
import Image from "next/image";

import type {
  DepositMethod,
} from "@/components/Deposit/deposit.types";

type Props = {
  methods: DepositMethod[];
  selectedMethodId: string | null;
  onMethodChange: (id: string) => void;
  faceValue: string;
  onFaceValueChange: (value: string) => void;
  code: string;
  onCodeChange: (value: string) => void;
  pin: string;
  onPinChange: (value: string) => void;
  orderTotal: number;
};

export default function CheckoutGiftCardPayment({
  methods,
  selectedMethodId,
  onMethodChange,
  faceValue,
  onFaceValueChange,
  code,
  onCodeChange,
  pin,
  onPinChange,
  orderTotal,
}: Props) {
  const giftCards = useMemo(
    () =>
      methods.filter(
        (method) => method.type === "GIFT_CARD",
      ),
    [methods],
  );

  const selected =
    giftCards.find(
      (method) => method.id === selectedMethodId,
    ) ?? null;

  const converted =
    Number(faceValue) * (selected?.rate ?? 0);

  const extra = converted - orderTotal;

  return (
    <div
      className="
        mt-3
        rounded-lg
        border
        border-[var(--user-card-border)]
        bg-[var(--user-stat-bg)]
        p-3
      "
    >
      {/* Header */}
      <div
        className="
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <div>
          <p
            className="
              text-xs
              font-semibold
              text-[var(--user-title)]
            "
          >
            Gift card payment
          </p>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--user-text-muted)]
            "
          >
            Submit your gift card details for manual
            verification.
          </p>
        </div>

        <span
          className="
            shrink-0
            rounded-full
            border
            border-[var(--user-card-border)]
            px-2.5
            py-1
            text-[10px]
            font-medium
            text-[var(--user-text-muted)]
          "
        >
          ${orderTotal.toFixed(2)} order
        </span>
      </div>

      {/* Gift Card Form and Brand Icon */}
      <div
        className={`
          mt-3
          grid
          gap-3
          ${
            selected?.icon
              ? "sm:grid-cols-[minmax(0,1fr)_80px] sm:items-start"
              : "grid-cols-1"
          }
        `}
      >
        {/* Form */}
        <div
          className="
            min-w-0
            rounded-lg
            border
            border-[var(--user-card-border)]
            bg-[var(--user-card-bg)]
            p-3
          "
        >
          {/* Gift Card Brand */}
          <label
            className="
              block
              text-[11px]
              font-medium
              text-[var(--user-title)]
            "
          >
            Gift card brand

            <select
              value={selectedMethodId ?? ""}
              onChange={(event) =>
                onMethodChange(event.target.value)
              }
              className="
                mt-1
                h-10
                w-full
                rounded-lg
                border
                border-[var(--user-card-border)]
                bg-[var(--user-card-bg)]
                px-3
                text-xs
                text-[var(--user-title)]
                outline-none
                focus:border-[var(--primary)]
              "
            >
              <option value="">
                Select a gift card
              </option>

              {giftCards.map((method) => (
                <option
                  key={method.id}
                  value={method.id}
                >
                  {method.name}
                </option>
              ))}
            </select>
          </label>

          {giftCards.length === 0 && (
            <p
              className="
                mt-2
                text-xs
                text-[var(--user-text-muted)]
              "
            >
              No gift cards are currently available.
            </p>
          )}

          {/* Face Value and PIN */}
          <div
            className="
              mt-3
              grid
              gap-3
              sm:grid-cols-2
            "
          >
            <label
              className="
                block
                text-[11px]
                font-medium
                text-[var(--user-title)]
              "
            >
              Card face value (USD)

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={faceValue}
                onChange={(event) =>
                  onFaceValueChange(event.target.value)
                }
                placeholder="100.00"
                className="
                  mt-1
                  h-10
                  w-full
                  rounded-lg
                  border
                  border-[var(--user-card-border)]
                  bg-[var(--user-card-bg)]
                  px-3
                  text-xs
                  text-[var(--user-title)]
                  outline-none
                  focus:border-[var(--primary)]
                "
              />
            </label>

            <label
              className="
                block
                text-[11px]
                font-medium
                text-[var(--user-title)]
              "
            >
              Card PIN{" "}
              <span className="font-normal text-[var(--user-text-muted)]">
                (if required)
              </span>

              <input
                type="password"
                autoComplete="off"
                value={pin}
                onChange={(event) =>
                  onPinChange(event.target.value)
                }
                placeholder="Enter PIN"
                className="
                  mt-1
                  h-10
                  w-full
                  rounded-lg
                  border
                  border-[var(--user-card-border)]
                  bg-[var(--user-card-bg)]
                  px-3
                  text-xs
                  text-[var(--user-title)]
                  outline-none
                  focus:border-[var(--primary)]
                "
              />
            </label>
          </div>

          {/* Gift Card Code */}
          <label
            className="
              mt-3
              block
              text-[11px]
              font-medium
              text-[var(--user-title)]
            "
          >
            Gift card code

            <input
              type="password"
              autoComplete="off"
              value={code}
              onChange={(event) =>
                onCodeChange(event.target.value)
              }
              placeholder="Enter gift card code"
              className="
                mt-1
                h-10
                w-full
                rounded-lg
                border
                border-[var(--user-card-border)]
                bg-[var(--user-card-bg)]
                px-3
                text-xs
                text-[var(--user-title)]
                outline-none
                focus:border-[var(--primary)]
              "
            />
          </label>

          {/* Conversion Summary */}
          {selected && Number(faceValue) > 0 && (
            <div
              className="
                mt-3
                rounded-lg
                border
                border-[var(--user-card-border)]
                bg-[var(--user-stat-bg)]
                p-3
                text-[11px]
                text-[var(--user-text-muted)]
              "
            >
              <div className="flex justify-between gap-2">
                <span>Conversion rate</span>

                <strong className="text-[var(--user-title)]">
                  {(
                    (selected.rate ?? 0) * 100
                  ).toFixed(2)}%
                </strong>
              </div>

              <div className="mt-1 flex justify-between gap-2">
                <span>Estimated card value</span>

                <strong className="text-[var(--user-title)]">
                  ${converted.toFixed(2)}
                </strong>
              </div>

              <div className="mt-1 flex justify-between gap-2">
                <span>Order total</span>

                <strong className="text-[var(--user-title)]">
                  ${orderTotal.toFixed(2)}
                </strong>
              </div>

              {extra >= 0 ? (
                <div className="mt-1 flex justify-between gap-2">
                  <span>Wallet credit after approval</span>

                  <strong className="text-[var(--user-title)]">
                    ${extra.toFixed(2)}
                  </strong>
                </div>
              ) : (
                <p className="mt-2 text-red-500">
                  This card does not cover the order total
                  at the current rate.
                </p>
              )}
            </div>
          )}

          <p
            className="
              mt-2
              text-[10px]
              leading-4
              text-[var(--user-text-muted)]
            "
          >
            Your gift card is not charged automatically.
            Your order and any remaining wallet credit are
            processed only after admin verification.
          </p>
        </div>

{/* Gift Card Brand Icon */}
{selected?.icon && (
  <div
    className="
      flex
      h-20
      w-20
      items-center
      justify-center
      rounded-full
      border
      border-[var(--user-card-border)]
      bg-[var(--user-card-bg)]
      p-1
    "
  >
    <Image
      src={selected.icon}
      alt={`${selected.name} icon`}
      width={96}
      height={96}
className="
  h-[86px]
  w-[86px]
  rounded-full
  object-contain
"
    />
  </div>
)}
      </div>
    </div>
  );
}
