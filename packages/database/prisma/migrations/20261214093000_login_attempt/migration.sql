-- Login history for the Owner and the 5-attempt / 15-minute lock (PRD 5.B, 5.C).
CREATE TABLE "login_attempt" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_attempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "login_attempt_email_createdAt_idx" ON "login_attempt"("email", "createdAt");