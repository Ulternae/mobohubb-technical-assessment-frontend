import "server-only";

import { betterAuth } from "better-auth/minimal";
import type { BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { customSession } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

import { serverEnv } from "@/config/env.server";
import { authEmailService } from "@/emails/services/auth-email.service";
import { prisma } from "@/lib/db/prisma";

const options = {
  appName: "Mobohubb",
  baseURL: serverEnv.BETTER_AUTH_URL,
  secret: serverEnv.BETTER_AUTH_SECRET,

  database: prismaAdapter(prisma, {
    provider: "sqlite",
  }),

  socialProviders: {
    google: {
      clientId: serverEnv.GOOGLE_CLIENT_ID,
      clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }, req) => {
      await authEmailService.sendVerifyAccountEmail({ user, url, req });
    },
  },

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, req) => {
      await authEmailService.sendResetPasswordEmail({ user, url, req });
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  }
} satisfies BetterAuthOptions;

const auth = betterAuth({
  ...options,

  plugins: [
    customSession(
      async ({ user, session }) => {
        return {
          user,
          session: {
            ...session,
          },
        };
      },
      options,
    ),

    nextCookies(),
  ],
});

export { auth };

export type Session = typeof auth.$Infer.Session;
export type ListSessions = Awaited<ReturnType<typeof auth.api.listSessions>>;
