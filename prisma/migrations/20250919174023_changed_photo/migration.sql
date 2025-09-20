/*
  Warnings:

  - Added the required column `status` to the `Photo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Photo" ADD COLUMN     "status" TEXT NOT NULL;
