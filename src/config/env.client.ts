import { z } from "zod";

const nonEmpty = z.string().min(1);

const clientEnvSchema = z.object({
});

export const clientEnv = clientEnvSchema.parse({
});