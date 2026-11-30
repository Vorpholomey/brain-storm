-- AlterTable: Add nullable name column first
ALTER TABLE "User" ADD COLUMN     "name" TEXT;

-- Update existing rows with a default derived from email (part before @)
UPDATE "User" SET "name" = split_part("email", '@', 1) WHERE "name" IS NULL;

-- Now make the column NOT NULL
ALTER TABLE "User" ALTER COLUMN "name" SET NOT NULL;
