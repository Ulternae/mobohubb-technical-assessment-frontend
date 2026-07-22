import { z } from "zod";

const nonEmpty = z.string().min(1);

const serverEnvSchema = z.object({
  DATABASE_URL: nonEmpty,
  DATABASE_TOKEN: nonEmpty,
});

export const serverEnv = serverEnvSchema.parse(process.env);
