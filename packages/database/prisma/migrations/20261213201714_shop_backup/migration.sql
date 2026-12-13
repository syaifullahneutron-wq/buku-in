-- CreateEnum
CREATE TYPE "BackupKind" AS ENUM ('MANUAL', 'AUTO');

-- CreateTable
CREATE TABLE "backup" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "BackupKind" NOT NULL DEFAULT 'MANUAL',
    "size" INTEGER NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "backup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "backup_userId_createdAt_idx" ON "backup"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "backup" ADD CONSTRAINT "backup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
