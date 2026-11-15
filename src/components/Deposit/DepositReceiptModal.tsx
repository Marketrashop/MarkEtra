
"use client";

import { useState } from "react";

import DepositReceiptUploader from "./DepositReceiptUploader";

import type {
  DepositMethod,
} from "./deposit.types";

import {
  formatDepositMoney,
} from "./deposit.utils";

import {
  Eye,
  EyeOff,
} from "lucide-react";

type DepositReceiptModalProps = {
  open: boolean;
  method: DepositMethod;
  amount: number;
  file: File | null;
  submitting: boolean;
  onFileChange: (file: File) => void;
  giftCardCode: string;
  giftCardPin: string;
  onGiftCardCodeChange: (value: string) => void;
  onGiftCardPinChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export default function DepositReceiptModal({
  open,
  method,
  amount,
  file,
  submitting,
  onFileChange,
  giftCardCode,
  giftCardPin,
  onGiftCardCodeChange,
  onGiftCardPinChange,
  onClose,
  onSubmit,
}: DepositReceiptModalProps) {
  const [showGiftCardCode, setShowGiftCardCode] = useState(true);
  const [showGiftCardPin, setShowGiftCardPin] = useState(true);

  if (!open) {
    return null;
  }

  const isGiftCard = method.type === "GIFT_CARD";

  return (
    <div
      className="
        fixed
        inset-0
        z-[999]
        flex
        items-center
        justify-center
        overflow-y-auto
        overscroll-contain
        bg-[rgba(5,10,35,0.78)]
        backdrop-blur-md
        p-4
        sm:p-5
      "
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 45%, rgba(91,92,240,0.13) 0%, transparent 58%)",
      }}
    >
      <div
        className="
          my-auto
          max-h-[calc(100vh-32px)]
          max-h-[calc(100dvh-32px)]
          w-full
          max-w-xl
          overflow-x-hidden
          overflow-y-auto
          overscroll-contain
          rounded-xl
          border
          border-[var(--deposit-modal-border)]
          bg-[var(--deposit-modal-bg)]
          p-3
          shadow-[var(--deposit-modal-shadow)]
          sm:rounded-[var(--deposit-modal-radius)]
          sm:p-5
        "
      >
        <h2
          className="
            text-[15px]
            font-bold
            text-[var(--deposit-modal-title)]
            sm:text-xl
          "
        >
          Proceed to Deposit
        </h2>

        <p
          className="
            mt-1
            text-[10px]
            leading-4
            text-[var(--deposit-modal-text)]
            sm:text-xs
          "
        >
          Complete your payment using the details below.
        </p>

        <div
          className="
            mt-3
            space-y-2
            rounded-lg
            border
            border-[var(--deposit-modal-summary-border)]
            bg-[var(--deposit-modal-summary-bg)]
            p-2.5
            sm:mt-5
            sm:space-y-3
            sm:rounded-xl
            sm:p-4
          "
        >
          <SummaryRow
            label="Payment Method"
            value={method.name}
          />

          {!isGiftCard && (
            <SummaryRow
              label="Wallet Address"
              value={method.address}
            />
          )}

          <SummaryRow
            label={isGiftCard ? "Card Face Value" : "Deposit Amount"}
            value={formatDepositMoney(amount)}
          />

          {isGiftCard && (
            <SummaryRow
              label="Estimated wallet credit"
              value={formatDepositMoney(
                amount * (method.rate ?? 0),
              )}
            />
          )}
        </div>

        {isGiftCard ? (
          <>
            <div className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
              <label className="block text-[10px] font-medium text-[var(--deposit-modal-title)] sm:text-xs">
                Gift card code

                <div
                  className="
                    mt-1
                    flex
                    h-9
                    w-full
                    items-center
                    rounded-lg
                    border
                    border-[var(--deposit-modal-border)]
                    bg-[var(--deposit-modal-summary-bg)]
                    transition-colors
                    focus-within:border-[var(--primary)]
                    sm:h-10
                  "
                >
                  <input
                    type={showGiftCardCode ? "text" : "password"}
                    autoComplete="off"
                    value={giftCardCode}
                    onChange={(event) =>
                      onGiftCardCodeChange(event.target.value)
                    }
                    className="
                      h-full
                      min-w-0
                      flex-1
                      bg-transparent
                      px-3
                      text-xs
                      text-[var(--deposit-modal-title)]
                      outline-none
                    "
                    placeholder="Enter gift card code"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowGiftCardCode((previous) => !previous)
                    }
                    aria-label={
                      showGiftCardCode
                        ? "Hide gift card code"
                        : "Reveal gift card code"
                    }
                    aria-pressed={showGiftCardCode}
                    className="
                      flex
                      h-full
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-r-lg
                      text-[var(--deposit-modal-text)]
                      transition-colors
                      hover:text-[var(--deposit-modal-title)]
                    "
                  >
                    {showGiftCardCode ? (
                      <Eye size={16} />
                    ) : (
                      <EyeOff size={16} />
                    )}
                  </button>
                </div>
              </label>

              <label className="block text-[10px] font-medium text-[var(--deposit-modal-title)] sm:text-xs">
                Gift card PIN{" "}
                <span className="font-normal">(if required)</span>

                <div
                  className="
                    mt-1
                    flex
                    h-9
                    w-full
                    items-center
                    rounded-lg
                    border
                    border-[var(--deposit-modal-border)]
                    bg-[var(--deposit-modal-summary-bg)]
                    transition-colors
                    focus-within:border-[var(--primary)]
                    sm:h-10
                  "
                >
                  <input
                    type={showGiftCardPin ? "text" : "password"}
                    autoComplete="off"
                    value={giftCardPin}
                    onChange={(event) =>
                      onGiftCardPinChange(event.target.value)
                    }
                    className="
                      h-full
                      min-w-0
                      flex-1
                      bg-transparent
                      px-3
                      text-xs
                      text-[var(--deposit-modal-title)]
                      outline-none
                    "
                    placeholder="Enter PIN"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowGiftCardPin((previous) => !previous)
                    }
                    aria-label={
                      showGiftCardPin
                        ? "Hide gift card PIN"
                        : "Reveal gift card PIN"
                    }
                    aria-pressed={showGiftCardPin}
                    className="
                      flex
                      h-full
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-r-lg
                      text-[var(--deposit-modal-text)]
                      transition-colors
                      hover:text-[var(--deposit-modal-title)]
                    "
                  >
                    {showGiftCardPin ? (
                      <Eye size={16} />
                    ) : (
                      <EyeOff size={16} />
                    )}
                  </button>
                </div>
              </label>
            </div>

            <div className="mt-3 sm:mt-4">
              <DepositReceiptUploader
                file={file}
                onChange={onFileChange}
                title="Upload Gift Card Image (Optional)"
                description="Upload a clear photo of the front of your gift card, if available."
                formats="PNG • JPG • JPEG • WEBP"
                accept="image/png,image/jpeg,image/webp"
              />
            </div>
          </>
        ) : (
          <DepositReceiptUploader
            file={file}
            onChange={onFileChange}
          />
        )}

        <div
          className="
            mt-3
            rounded-lg
            border
            border-[var(--deposit-modal-summary-border)]
            bg-[var(--deposit-modal-summary-bg)]
            p-2.5
            sm:mt-5
            sm:rounded-xl
            sm:p-4
          "
        >
          <h3
            className="
              text-[11px]
              font-semibold
              text-[var(--deposit-modal-title)]
              sm:text-sm
            "
          >
            Notes
          </h3>

          <ul
            className="
              mt-2
              list-disc
              space-y-1
              pl-4
              text-[10px]
              leading-4
              text-[var(--deposit-modal-text)]
              sm:mt-3
              sm:pl-5
              sm:text-xs
            "
          >
            {isGiftCard ? (
              <li>
                Your gift card details will be encrypted and reviewed by an administrator.
              </li>
            ) : (
              <>
                <li>Make sure the transaction hash is visible.</li>
                <li>Upload only after successful payment.</li>
              </>
            )}
          </ul>
        </div>

        <div
          className="
            mt-3
            flex
            flex-col-reverse
            gap-2
            sm:mt-5
            sm:flex-row
            sm:justify-end
            sm:gap-3
          "
        >
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="
              h-9
              rounded-lg
              border
              border-[var(--deposit-modal-cancel-border)]
              bg-[var(--deposit-modal-cancel-bg)]
              px-4
              text-xs
              font-medium
              text-[var(--deposit-modal-cancel-text)]
              transition-all
              duration-300
              hover:bg-[var(--deposit-modal-cancel-hover)]
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:h-auto
              sm:rounded-xl
              sm:px-5
              sm:py-2.5
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={
              (isGiftCard ? !giftCardCode.trim() : !file) ||
              submitting
            }
            className="
              h-9
              rounded-lg
              border
              border-white
              bg-[#0B3B91]
              px-4
              text-xs
              font-semibold
              text-white
              transition-all
              duration-300
              hover:bg-[#082d6d]
              disabled:cursor-not-allowed
              disabled:border-white/50
              disabled:bg-[#0B3B91]/50
              disabled:text-white/70
              sm:h-auto
              sm:rounded-xl
              sm:px-5
              sm:py-2.5
            "
          >
            {submitting ? "Submitting..." : "Submit Deposit"}
          </button>
        </div>
      </div>
    </div>
  );
}

type SummaryRowProps = {
  label: string;
  value: string;
};

function SummaryRow({
  label,
  value,
}: SummaryRowProps) {
  return (
    <div className="flex items-start justify-between gap-2.5 sm:gap-4">
      <span
        className="
          shrink-0
          text-[10px]
          text-[var(--deposit-modal-text)]
          sm:text-xs
        "
      >
        {label}
      </span>

      <span
        className="
          max-w-[65%]
          break-all
          text-right
          text-[10px]
          font-medium
          leading-4
          text-[var(--deposit-modal-title)]
          sm:max-w-[60%]
          sm:text-xs
        "
      >
        {value}
      </span>
    </div>
  );
}
