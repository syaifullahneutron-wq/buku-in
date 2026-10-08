-- AlterEnum: replace Polar-era statuses with Mayar-oriented statuses
CREATE TYPE "SubscriptionStatus_new" AS ENUM ('incomplete', 'trialing', 'active', 'canceled', 'expired');

ALTER TABLE "subscription" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "subscription"
  ALTER COLUMN "status" TYPE "SubscriptionStatus_new"
  USING (
    CASE
      WHEN "status"::text = 'incomplete_expired' THEN 'expired'::"SubscriptionStatus_new"
      WHEN "status"::text = 'past_due' THEN 'active'::"SubscriptionStatus_new"
      WHEN "status"::text = 'unpaid' THEN 'incomplete'::"SubscriptionStatus_new"
      WHEN "status"::text IN ('incomplete', 'trialing', 'active', 'canceled') THEN "status"::text::"SubscriptionStatus_new"
      ELSE 'incomplete'::"SubscriptionStatus_new"
    END
  );

DROP TYPE "SubscriptionStatus";
ALTER TYPE "SubscriptionStatus_new" RENAME TO "SubscriptionStatus";

-- User.mobile for Mayar membership registration
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "mobile" TEXT;

-- Mayar membership fields
ALTER TABLE "subscription" ADD COLUMN IF NOT EXISTS "memberId" TEXT;
ALTER TABLE "subscription" ADD COLUMN IF NOT EXISTS "membershipTierId" TEXT;
ALTER TABLE "subscription" ADD COLUMN IF NOT EXISTS "rawPayload" TEXT;

-- Backfill required Mayar columns for existing rows
UPDATE "subscription"
SET
  "memberId" = COALESCE(NULLIF("memberId", ''), "id"),
  "membershipTierId" = COALESCE(NULLIF("membershipTierId", ''), "productId"),
  "currency" = COALESCE(NULLIF("currency", ''), 'IDR');

ALTER TABLE "subscription" ALTER COLUMN "memberId" SET NOT NULL;
ALTER TABLE "subscription" ALTER COLUMN "membershipTierId" SET NOT NULL;
ALTER TABLE "subscription" ALTER COLUMN "currency" SET DEFAULT 'IDR';

-- Drop Polar-only columns
ALTER TABLE "subscription" DROP COLUMN IF EXISTS "discountId";
ALTER TABLE "subscription" DROP COLUMN IF EXISTS "checkoutId";
ALTER TABLE "subscription" DROP COLUMN IF EXISTS "customerCancellationReason";
ALTER TABLE "subscription" DROP COLUMN IF EXISTS "customerCancellationComment";
ALTER TABLE "subscription" DROP COLUMN IF EXISTS "customFieldData";

CREATE UNIQUE INDEX IF NOT EXISTS "subscription_memberId_key" ON "subscription"("memberId");
CREATE INDEX IF NOT EXISTS "subscription_membershipTierId_idx" ON "subscription"("membershipTierId");
