import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { verification } from "@/server/db/schema";
import { env } from "@/env";

export const authRouter = createTRPCRouter({
  // After BetterAuth stores a password reset token in the verification table,
  // this procedure reads the latest token for the given email and returns
  // the full clickable reset URL — used in the dev/no-email popup flow.
  getResetLink: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      // BetterAuth stores reset tokens with identifier = email
      const record = await ctx.db.query.verification.findFirst({
        where: eq(verification.identifier, input.email),
        orderBy: desc(verification.createdAt),
      });

      if (!record) {
        throw new Error("No reset token found. Please request a new one.");
      }

      // Check expiry
      if (record.expiresAt < new Date()) {
        throw new Error("Reset token has expired. Please request a new one.");
      }

      const baseUrl = env.BETTER_AUTH_URL ?? "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${record.value}`;

      return { resetUrl };
    }),
});