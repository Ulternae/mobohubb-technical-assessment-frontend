import { z } from "zod";

const TASK_TITLE_MAX_LENGTH = 160;
const TASK_DESCRIPTION_MAX_LENGTH = 1000;

const optionalDescriptionSchema = z
  .string()
  .trim()
  .max(TASK_DESCRIPTION_MAX_LENGTH, "too_long")
  .nullable()
  .transform((value) => (value === "" ? null : value))
  .optional();

export const taskPrioritySchema = z.enum(["low", "medium", "high"]);

const taskSearchSchema = z
  .string()
  .trim()
  .max(TASK_TITLE_MAX_LENGTH, "too_long")
  .transform((value) => value || undefined)
  .optional();

export const taskIdSchema = z.coerce.number().int().positive("invalid_id");

export const taskCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "required")
    .max(TASK_TITLE_MAX_LENGTH, "too_long"),
  description: optionalDescriptionSchema,
  priority: taskPrioritySchema,
});

export const taskUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "required")
      .max(TASK_TITLE_MAX_LENGTH, "too_long")
      .optional(),
    description: optionalDescriptionSchema,
    priority: taskPrioritySchema.optional(),
    completed: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "at_least_one_field",
  });

export const taskFiltersSchema = z.object({
  completed: z.boolean().optional(),
  priority: taskPrioritySchema.optional(),
  search: taskSearchSchema,
});

export const taskFilterQuerySchema = z
  .object({
    completed: z.enum(["true", "false"]).optional(),
    priority: taskPrioritySchema.optional(),
    search: taskSearchSchema,
    page: z.coerce.number().int().positive().optional(),
    pageSize: z.coerce.number().int().min(1).max(100).optional(),
  })
  .transform(({ completed, priority, search, page, pageSize }) => ({
    completed: completed === undefined ? undefined : completed === "true",
    priority,
    search,
    page,
    pageSize,
  }));

export const taskPaginationSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().min(1).max(100),
});

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
export type TaskFilters = z.infer<typeof taskFiltersSchema>;
export type TaskPagination = z.infer<typeof taskPaginationSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

export {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
};
