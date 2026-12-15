-- AlterTable
ALTER TABLE "audit_log" ADD COLUMN     "actorId" TEXT;

-- AlterTable
ALTER TABLE "expense" ADD COLUMN     "referenceId" TEXT;
