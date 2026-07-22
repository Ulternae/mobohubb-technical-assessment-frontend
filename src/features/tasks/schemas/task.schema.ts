import { z } from "zod";

export const taskPrioritySchema = z.enum(["low", "medium", "high"]);

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, "required").max(160, "too_long"),
  description: z.string().trim().max(1000, "too_long").optional(),
  priority: taskPrioritySchema,
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;
