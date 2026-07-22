import { z } from "zod";

const nonEmpty = z.string().min(1);

const serverEnvSchema = z.object({
  DATABASE_URL: nonEmpty,
  DATABASE_TOKEN: nonEmpty,
  
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  
  GOOGLE_CLIENT_ID: nonEmpty,
  GOOGLE_CLIENT_SECRET: nonEmpty,

  RESEND_API_KEY: nonEmpty,

  PROTOCOL: nonEmpty,
  HOST: nonEmpty,
  APP_HOST: nonEmpty,

  EMAIL_FROM_SECURITY: nonEmpty,
  EMAIL_FROM_AUTH: nonEmpty,
});

export const serverEnv = serverEnvSchema.parse(process.env);
