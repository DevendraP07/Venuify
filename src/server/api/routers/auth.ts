import { z } from "zod";
import { desc, gt } from "drizzle-orm";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { verification } from "@/server/db/schema";
import { env } from "@/env";

export const authRouter = createTRPCRouter({
  // BetterAuth stores reset tokens in the verification table with:
  //   identifier = full reset URL  e.g. "http://localhost:3000/api/auth/reset-password/TOKEN?callbackURL=..."
  //   value      = the raw token   e.g. "dog2HIZjV3SkZf2fD29eWLHc"
  //
  // The email is NOT in identifier — it is passed via sendResetPassword callback.
  // Strategy: after sendResetPassword fires, fetch the most recently inserted
  // non-expired verification row and extract the token from the identifier URL.
  getResetLink: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx }) => {
      const now = new Date();

      // Fetch the most recently created non-expired verification record.
      // BetterAuth only ever has one active reset token at a time per user.
      const record = await ctx.db.query.verification.findFirst({
        where: gt(verification.expiresAt, now),
        orderBy: desc(verification.createdAt),
      });

      if (!record) {
        throw new Error(
          "No valid reset token found. Please request a new link.",
        );
      }

      // identifier is the full BetterAuth reset URL:
      // "http://localhost:3000/api/auth/reset-password/TOKEN?callbackURL=%2Freset-password"
      // We need to transform it into our own reset-password page URL:
      // "http://localhost:3000/reset-password?token=TOKEN"
      let resetUrl: string;

      try {
        const parsed = new URL(record.identifier);
        // Extract the token — it's the last segment of the pathname
        const pathParts = parsed.pathname.split("/").filter(Boolean);
        const token = pathParts[pathParts.length - 1];

        if (!token) throw new Error("Token not found in identifier URL");

        const baseUrl =
          env.BETTER_AUTH_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
        resetUrl = `${baseUrl}/reset-password?token=${token}`;
      } catch {
        // Fallback: identifier might just be the raw token or email
        const baseUrl =
          env.BETTER_AUTH_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
        resetUrl = `${baseUrl}/reset-password?token=${record.value}`;
      }

      return { resetUrl };
    }),
});