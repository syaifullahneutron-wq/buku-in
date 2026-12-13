-- Onboarding flow was a template leftover; BUKU-IN has no onboarding step.
DROP INDEX IF EXISTS "user_hasOnboarded_idx";
ALTER TABLE "user" DROP COLUMN IF EXISTS "hasOnboarded";