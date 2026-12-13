-- BUKU-IN is single-shop: every existing ADMIN belongs to the shop's OWNER so
-- both roles read and write the same data (previously each account had its own).
UPDATE "user"
SET "ownerId" = (SELECT "id" FROM "user" WHERE "appRole" = 'OWNER' ORDER BY "createdAt" LIMIT 1)
WHERE "appRole" = 'ADMIN'
  AND "ownerId" IS NULL
  AND EXISTS (SELECT 1 FROM "user" WHERE "appRole" = 'OWNER');
