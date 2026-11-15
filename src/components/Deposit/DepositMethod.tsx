
"use client";

import {
  Bitcoin,
  Gift,
  ChevronDown,
  ArrowLeftRight,
  Plus,
  X,
} from "lucide-react";

import type {
  DepositMethod as DepositMethodType,
} from "./deposit.types";

type PaymentType = "CRYPTO" | "GIFT_CARD";

type DepositMethodProps = {
  methods: DepositMethodType[];
  loading: boolean;
  value: DepositMethodType | null;
  onChange: (method: DepositMethodType | null) => void;
  selectedType: PaymentType | null;
  onTypeChange: (type: PaymentType) => void;
  chooserOpen: boolean;
  onChooserOpenChange: (open: boolean) => void;
};

export default function DepositMethod({
  methods,
  loading,
  value,
  onChange,
  selectedType,
  onTypeChange,
  chooserOpen,
  onChooserOpenChange,
}: DepositMethodProps) {
  const visibleMethods = selectedType
    ? methods.filter((method) => method.type === selectedType)
    : [];

  function chooseType(type: PaymentType) {
    onChange(null);
    onTypeChange(type);
    onChooserOpenChange(false);
  }

  return (
    <>
      {chooserOpen && (
        <div
          className="
            fixed
            inset-0
            z-[1000]
            flex
            items-center
            justify-center
            bg-black/55
            p-2
            backdrop-blur-sm
            sm:p-4
          "
          onClick={() => onChooserOpenChange(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deposit-type-title"
            onClick={(event) => event.stopPropagation()}
            className="
              relative
              w-full
              max-w-[320px]
              rounded-xl
              border
              border-[var(--deposit-method-border)]
              bg-[var(--deposit-method-bg)]
              p-3
              shadow-2xl
              sm:max-w-[360px]
              sm:rounded-2xl
              sm:p-5
            "
          >
            <div className="relative mb-3 text-center sm:mb-4">
              <h2
                id="deposit-type-title"
                className="
                  text-sm
                  font-bold
                  text-[var(--deposit-method-title)]
                  sm:text-base
                "
              >
                Choose Payment Method
              </h2>

              <p className="mt-1 text-[10px] text-[var(--deposit-method-text)] sm:text-xs">
                Select how you would like to fund your wallet.
              </p>

              <button
                type="button"
                onClick={() => onChooserOpenChange(false)}
                aria-label="Close payment method selection"
                className="
                  absolute
                  -right-1
                  -top-1
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-lg
                  text-[var(--deposit-method-text)]
                  transition-colors
                  hover:bg-[var(--deposit-method-select-bg)]
                  hover:text-[var(--deposit-method-title)]
                  sm:-right-2
                  sm:-top-2
                  sm:h-8
                  sm:w-8
                "
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-2 sm:space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => chooseType("CRYPTO")}
                className="
                  flex
                  w-full
                  items-center
                  gap-2.5
                  rounded-lg
                  border
                  border-[var(--deposit-method-select-border)]
                  bg-[var(--deposit-method-select-bg)]
                  px-3
                  py-2.5
                  text-left
                  transition
                  hover:border-[var(--deposit-method-select-focus)]
                  disabled:cursor-wait
                  disabled:opacity-60
                  sm:gap-3
                  sm:rounded-xl
                  sm:px-4
                  sm:py-3.5
                "
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 sm:h-10 sm:w-10 sm:rounded-xl">
                  <Bitcoin size={19} className="sm:hidden" />
                  <Bitcoin size={22} className="hidden sm:block" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[var(--deposit-method-title)] sm:text-sm">
                    CRYPTO
                  </span>
                  <span className="mt-0.5 block text-[10px] text-[var(--deposit-method-text)] sm:text-[11px]">
                    Fund with cryptocurrency
                  </span>
                </span>

                <ChevronDown
                  className="-rotate-90 shrink-0 text-[var(--deposit-method-text)]"
                  size={15}
                />
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => chooseType("GIFT_CARD")}
                className="
                  flex
                  w-full
                  items-center
                  gap-2.5
                  rounded-lg
                  border
                  border-[var(--deposit-method-select-border)]
                  bg-[var(--deposit-method-select-bg)]
                  px-3
                  py-2.5
                  text-left
                  transition
                  hover:border-[var(--deposit-method-select-focus)]
                  disabled:cursor-wait
                  disabled:opacity-60
                  sm:gap-3
                  sm:rounded-xl
                  sm:px-4
                  sm:py-3.5
                "
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500 sm:h-10 sm:w-10 sm:rounded-xl">
                  <Gift size={19} className="sm:hidden" />
                  <Gift size={22} className="hidden sm:block" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[var(--deposit-method-title)] sm:text-sm">
                    GIFT CARD
                  </span>
                  <span className="mt-0.5 block text-[10px] text-[var(--deposit-method-text)] sm:text-[11px]">
                    Fund with a supported gift card
                  </span>
                </span>

                <ChevronDown
                  className="-rotate-90 shrink-0 text-[var(--deposit-method-text)]"
                  size={15}
                />
              </button>
            </div>

            {loading && (
              <p className="mt-2.5 text-center text-[10px] text-[var(--deposit-method-text)] sm:mt-3 sm:text-[11px]">
                Loading available methods...
              </p>
            )}
          </div>
        </div>
      )}

      {!selectedType && !chooserOpen && (
        <section className="mt-5 rounded-[var(--deposit-method-radius)] border border-[var(--deposit-method-border)] bg-[var(--deposit-method-bg)] p-3 shadow-[var(--deposit-method-shadow)] sm:mt-8 sm:p-[var(--deposit-method-padding)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-[var(--deposit-method-title)] sm:text-base">
                Add funds to your wallet
              </h2>
              <p className="mt-1 text-[11px] leading-5 text-[var(--deposit-method-text)] sm:text-xs">
                Choose a payment method when you are ready to make a deposit.
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => onChooserOpenChange(true)}
              className="
                inline-flex
                min-h-8
                shrink-0
                items-center
                justify-center
                gap-1.5
                rounded-lg
                border
                border-white
                bg-[#5B5CF0]
                px-2.5
                py-1.5
                text-center
                text-[10px]
                font-semibold
                text-white
                transition-colors
                hover:bg-[#4D4EE0]
                hover:border-white
                disabled:cursor-wait
                disabled:opacity-60
                sm:min-h-9
                sm:gap-2
                sm:px-3
                sm:py-2
                sm:text-xs
              "
            >
              <Plus size={12} />
              Make a Deposit
            </button>
          </div>
        </section>
      )}

      {selectedType && (
        <section className="mt-5 rounded-[var(--deposit-method-radius)] border border-[var(--deposit-method-border)] bg-[var(--deposit-method-bg)] p-3 shadow-[var(--deposit-method-shadow)] transition-all duration-300 sm:mt-8 sm:p-[var(--deposit-method-padding)]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-[var(--deposit-method-title)] sm:text-[20px]">
                {selectedType === "CRYPTO" ? "Cryptocurrency" : "Gift Card"}
              </h2>
              <p className="mt-1 text-[11px] leading-5 text-[var(--deposit-method-text)] sm:text-[14px]">
                Select an available{" "}
                {selectedType === "CRYPTO"
                  ? "cryptocurrency"
                  : "gift card brand"}
                .
              </p>
            </div>

            <button
              type="button"
              onClick={() => onChooserOpenChange(true)}
              className="
                inline-flex
                min-h-8
                shrink-0
                items-center
                justify-center
                gap-1
                rounded-lg
                border
                border-white
                bg-[#5B5CF0]
                px-2
                py-1.5
                text-center
                text-[10px]
                font-semibold
                text-white
                transition-colors
                hover:bg-[#4D4EE0]
                hover:border-white
                sm:min-h-9
                sm:gap-1.5
                sm:px-2.5
                sm:py-2
                sm:text-xs
              "
            >
              <ArrowLeftRight size={11} />
              Change
            </button>
          </div>

          <select
            value={value?.id ?? ""}
            disabled={loading || visibleMethods.length === 0}
            onChange={(event) => {
              const method = visibleMethods.find(
                (item) => item.id === event.target.value
              );

              if (method) onChange(method);
            }}
            className="
              mt-4
              h-12
              w-full
              rounded-xl
              border
              border-[var(--deposit-method-select-border)]
              bg-[var(--deposit-method-select-bg)]
              px-4
              text-sm
              leading-normal
              text-[var(--deposit-method-select-text)]
              outline-none
              transition-colors
              focus:border-[var(--deposit-method-select-focus)]
              disabled:cursor-not-allowed
              disabled:opacity-60
              sm:mt-5
            "
          >
            <option value="">
              {loading
                ? "Loading payment methods..."
                : visibleMethods.length
                  ? `Select ${
                      selectedType === "CRYPTO"
                        ? "a cryptocurrency"
                        : "a gift card brand"
                    }`
                  : `No active ${
                      selectedType === "CRYPTO"
                        ? "cryptocurrency"
                        : "gift card"
                    } methods available`}
            </option>

            {visibleMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.name}
              </option>
            ))}
          </select>
        </section>
      )}
    </>
  );
}
