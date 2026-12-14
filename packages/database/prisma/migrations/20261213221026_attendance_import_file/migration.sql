-- AlterTable
ALTER TABLE "attendance_import" ADD COLUMN     "fileData" BYTEA,
ADD COLUMN     "uploadedById" TEXT;
