-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('mayar', 'polar', 'midtrans', 'doku');

-- AlterTable
ALTER TABLE "subscription" ADD COLUMN "provider" "PaymentProvider" NOT NULL DEFAULT 'mayar';
ALTER TABLE "subscription" ADD COLUMN "lookupKey" TEXT;
ALTER TABLE "subscription" ADD COLUMN "externalSubscriptionId" TEXT;

-- Make Mayar-specific fields optional
ALTER TABLE "subscription" ALTER COLUMN "memberId" DROP NOT NULL;
ALTER TABLE "subscription" ALTER COLUMN "membershipTierId" DROP NOT NULL;

-- Backfill normalized fields for existing Mayar rows
UPDATE "subscription"
SET
  "provider" = 'mayar',
  "lookupKey" = COALESCE("membershipTierId", "productId"),
  "externalSubscriptionId" = COALESCE("memberId", "id")
WHERE "lookupKey" IS NULL;

-- CreateIndex
CREATE UNIQUE INDEX "subscription_externalSubscriptionId_key" ON "subscription"("externalSubscriptionId");
CREATE INDEX "subscription_lookupKey_idx" ON "subscription"("lookupKey");
CREATE INDEX "subscription_provider_idx" ON "subscription"("provider");
