-- AlterTable
ALTER TABLE "business_profile" ADD COLUMN     "shiftReminderHour" INTEGER NOT NULL DEFAULT 17,
ADD COLUMN     "utcOffsetMinutes" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "expense" ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "income" ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "login_attempt" ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'LOGIN';

-- CreateTable
CREATE TABLE "attendance_name_mapping" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_name_mapping_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "attendance_name_mapping_userId_sourceName_key" ON "attendance_name_mapping"("userId", "sourceName");

-- AddForeignKey
ALTER TABLE "attendance_name_mapping" ADD CONSTRAINT "attendance_name_mapping_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
