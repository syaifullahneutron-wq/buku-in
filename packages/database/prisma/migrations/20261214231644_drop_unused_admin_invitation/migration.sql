/*
  Warnings:

  - You are about to drop the `admin_invitation` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "admin_invitation" DROP CONSTRAINT "admin_invitation_userId_fkey";

-- DropTable
DROP TABLE "admin_invitation";
