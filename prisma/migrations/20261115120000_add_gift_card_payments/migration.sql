CREATE TYPE "DepositMethodType" AS ENUM ('CRYPTO', 'GIFT_CARD');

ALTER TYPE "PaymentMethod" ADD VALUE 'GIFT_CARD';

ALTER TABLE "DepositMethod"
  ADD COLUMN "type" "DepositMethodType" NOT NULL DEFAULT 'CRYPTO',
  ADD COLUMN "rate" DECIMAL(10,6) NOT NULL DEFAULT 1;

ALTER TABLE "Deposit"
  ADD COLUMN "faceValue" DECIMAL(18,2),
  ADD COLUMN "giftCardCodeEnc" TEXT,
  ADD COLUMN "giftCardPinEnc" TEXT,
  ADD COLUMN "giftCardCodeHash" VARCHAR(64);

CREATE UNIQUE INDEX "Deposit_giftCardCodeHash_key" ON "Deposit"("giftCardCodeHash");

ALTER TABLE "Order"
  ADD COLUMN "giftCardDepositId" UUID;

CREATE UNIQUE INDEX "Order_giftCardDepositId_key" ON "Order"("giftCardDepositId");

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_giftCardDepositId_fkey"
  FOREIGN KEY ("giftCardDepositId") REFERENCES "Deposit"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TYPE "ActivityLogAction" ADD VALUE 'GIFT_CARD_DETAILS_REVEALED';

ALTER TYPE "AuthRequestType" ADD VALUE 'GIFT_CARD_SUBMISSION';
