-- CreateIndex
CREATE INDEX "session_userId_idx" ON "public"."session"("userId");

-- CreateIndex
CREATE INDEX "session_expiresAt_idx" ON "public"."session"("expiresAt");

-- CreateIndex
CREATE INDEX "subscription_userId_idx" ON "public"."subscription"("userId");

-- CreateIndex
CREATE INDEX "subscription_status_idx" ON "public"."subscription"("status");

-- CreateIndex
CREATE INDEX "subscription_productId_idx" ON "public"."subscription"("productId");

-- CreateIndex
CREATE INDEX "subscription_customerId_idx" ON "public"."subscription"("customerId");

-- CreateIndex
CREATE INDEX "user_email_idx" ON "public"."user"("email");

-- CreateIndex
CREATE INDEX "user_role_idx" ON "public"."user"("role");

-- CreateIndex
CREATE INDEX "user_createdAt_idx" ON "public"."user"("createdAt");

-- CreateIndex
CREATE INDEX "user_hasOnboarded_idx" ON "public"."user"("hasOnboarded");
