-- AlterTable
ALTER TABLE "user" ADD COLUMN     "ownerId" TEXT;

-- CreateIndex
CREATE INDEX "user_ownerId_idx" ON "user"("ownerId");

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
