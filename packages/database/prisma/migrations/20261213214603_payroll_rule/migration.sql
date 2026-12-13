-- CreateTable
CREATE TABLE "payroll_rule" (
    "userId" TEXT NOT NULL,
    "bonusOnTime" INTEGER NOT NULL DEFAULT 0,
    "deductLate" INTEGER NOT NULL DEFAULT 0,
    "deductAbsent" INTEGER NOT NULL DEFAULT 0,
    "targetPagi" INTEGER NOT NULL DEFAULT 0,
    "targetMalam" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_rule_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "payroll_rule" ADD CONSTRAINT "payroll_rule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
