import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "@/env";
import { db } from "@/server/db";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
      },
      phone: {
        type: "string",
        required: false,
      },
      address: {
        type: "string",
        required: false,
      },
      businessName: {
        type: "string",
        required: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    // FIX: sendResetPassword MUST be defined for BetterAuth to store the
    // reset token in the verification table. We use a no-op here because
    // we have no email service — the token is fetched directly from DB
    // and shown in the UI popup instead.
    sendResetPassword: async ({ user, url, token }) => {
      // Intentionally empty — token is already persisted to DB by BetterAuth
      // before this function is called. Our tRPC auth.getResetLink reads it.
      console.log(
        `[DEV] Password reset token for ${user.email}: ${url}`,
      );
    },
  },
});

export type Session = typeof auth.$Infer.Session;