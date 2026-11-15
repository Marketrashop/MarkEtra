
"use client";

import { useState } from "react";
import Image from "next/image";

import {
  DEPOSIT_SUGGESTED_AMOUNTS,
} from "./deposit.constants";

import type {
  DepositMethod,
} from "./deposit.types";

type DepositAmountProps = {
  value: number;
  onChange: (amount: number) => void;
  hidden?: boolean;
  title?: string;
  selectedMethod?: DepositMethod | null;
};

export default function DepositAmount({
  value,
  onChange,
  hidden = false,
  title = "Deposit Amount",
  selectedMethod = null,
}: DepositAmountProps) {
  const [isOtherSelected, setIsOtherSelected] =
    useState(false);

  if (hidden) {
    return null;
  }

  const isGiftCard =
    selectedMethod?.type === "GIFT_CARD";

  function handleSuggestedAmount(amount: number) {
    setIsOtherSelected(false);
    onChange(amount);
  }

  function handleOtherSelect() {
    setIsOtherSelected(true);
    onChange(0);
  }

  function handleOtherAmountChange(amount: number) {
    onChange(amount);
  }

  return (
    <section
      className="
        mt-5
        rounded-[var(--deposit-amount-radius)]
        border
        border-[var(--deposit-amount-border)]
        bg-[var(--deposit-amount-bg)]
        p-3
        shadow-[var(--deposit-amount-shadow)]
        transition-all
        duration-300
        sm:mt-8
        sm:p-[var(--deposit-amount-padding)]
      "
    >
      <h2
        className="
          text-[16px]
          font-bold
          text-[var(--deposit-amount-title)]
          sm:text-[20px]
        "
      >
        {title}
      </h2>

      <p
        className="
          mt-1
          text-[11px]
          leading-5
          text-[var(--deposit-amount-text)]
          sm:mt-2
          sm:text-[14px]
          sm:leading-6
        "
      >
        Select one of the suggested amounts or enter your preferred amount.
      </p>

      {/* Selected Gift Card Brand, Mobile Only */}
      {isGiftCard && (
        <div
          className="
            mt-3
            flex
            items-center
            gap-3
            rounded-xl
            border
            border-[var(--deposit-amount-border)]
            bg-[var(--deposit-amount-bg)]
            p-2.5
            sm:hidden
          "
        >
          <div
            className="
              relative
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-full
              bg-[var(--deposit-method-card-icon-bg)]
            "
          >
            {selectedMethod?.icon && (
              <Image
                src={selectedMethod.icon}
                alt={selectedMethod.name}
                fill
                sizes="40px"
                className="object-contain p-0.5"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="
                truncate
                text-[12px]
                font-semibold
                text-[var(--deposit-amount-title)]
              "
            >
              {selectedMethod?.name}
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                font-medium
                text-[var(--deposit-amount-text)]
              "
            >
              {selectedMethod?.symbol}
            </p>
          </div>

          <span
            className="
              shrink-0
              rounded-full
              border
              border-[var(--deposit-amount-border)]
              px-2
              py-1
              text-[9px]
              font-medium
              text-[var(--deposit-amount-text)]
            "
          >
            Gift Card
          </span>
        </div>
      )}

      {/* Suggested Amounts */}
      <div
        className="
          mt-4
          flex
          flex-wrap
          gap-1.5
          sm:mt-6
          sm:gap-3
        "
      >
        {DEPOSIT_SUGGESTED_AMOUNTS.map((amount) => {
          const isSelected =
            !isOtherSelected && value === amount;

          return (
            <button
              key={amount}
              type="button"
              onClick={() => handleSuggestedAmount(amount)}
              className={`
                rounded-md
                border
                px-2
                py-1
                text-[10px]
                font-medium
                transition-all
                duration-300
                sm:px-2
                sm:py-1
                sm:text-[11px]

                ${
                  isSelected
                    ? `
                        border-[var(--deposit-amount-chip-active-border)]
                        bg-[var(--deposit-amount-chip-active-bg)]
                        text-[var(--deposit-amount-chip-active-text)]
                      `
                    : `
                        border-[var(--deposit-amount-chip-border)]
                        bg-[var(--deposit-amount-chip-bg)]
                        text-[var(--deposit-amount-chip-text)]
                        hover:border-[var(--deposit-amount-chip-hover-border)]
                        hover:bg-[var(--deposit-amount-chip-hover-bg)]
                        hover:text-[var(--deposit-amount-chip-hover-text)]
                      `
                }
              `}
            >
              ${amount}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleOtherSelect}
          className={`
            rounded-md
            border
            px-2
            py-1
            text-[10px]
            font-medium
            transition-all
            duration-300
            sm:px-2
            sm:py-1
            sm:text-[11px]

            ${
              isOtherSelected
                ? `
                    border-[var(--deposit-amount-chip-active-border)]
                    bg-[var(--deposit-amount-chip-active-bg)]
                    text-[var(--deposit-amount-chip-active-text)]
                  `
                : `
                    border-[var(--deposit-amount-chip-border)]
                    bg-[var(--deposit-amount-chip-bg)]
                    text-[var(--deposit-amount-chip-text)]
                    hover:border-[var(--deposit-amount-chip-hover-border)]
                    hover:bg-[var(--deposit-amount-chip-hover-bg)]
                    hover:text-[var(--deposit-amount-chip-hover-text)]
                  `
            }
          `}
        >
          Other
        </button>
      </div>

      {/* Custom Amount */}
      {isOtherSelected && (
        <div className="mt-5 sm:mt-8">
          <label
            className="
              mb-1.5
              block
              text-[11px]
              font-medium
              text-[var(--deposit-amount-title)]
              sm:mb-2
              sm:text-[14px]
            "
          >
            Other Amount
          </label>

          <input
            type="number"
            min="1"
            value={value || ""}
            onChange={(event) =>
              handleOtherAmountChange(
                Number(event.target.value)
              )
            }
            placeholder="Enter amount in USD"
            autoFocus
            className="
              h-9
              w-full
              rounded-lg
              border
              border-[var(--deposit-amount-input-border)]
              bg-[var(--deposit-amount-input-bg)]
              px-3
              text-[12px]
              text-[var(--deposit-amount-input-text)]
              outline-none
              transition-all
              duration-300
              placeholder:text-[var(--deposit-amount-input-placeholder)]
              focus:border-[var(--deposit-amount-input-focus)]
              sm:h-auto
              sm:rounded-2xl
              sm:px-4
              sm:py-3
              sm:text-[15px]
            "
          />
        </div>
      )}
    </section>
  );
}
