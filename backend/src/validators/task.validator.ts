import { z } from "zod";
import { TaskStatus, TaskPriority } from "../models/task.model";

/**
 * Reusable ISO 8601 datetime string validator.
 * Accepts full ISO strings like "2026-02-20T10:00:00.000Z".
 */
const isoDateString = z
  .string()
  .datetime({ message: "Must be a valid ISO 8601 datetime string" });

/**
 * Schema for creating a new task.
 * - title: required, 3-100 characters
 * - description: optional, max 500 characters
 * - status: optional, defaults to TODO
 * - priority: optional, defaults to MEDIUM
 * - dueDate: optional, ISO 8601 datetime string
 */
export const createTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(60, "Title must not exceed 60 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description must not exceed 500 characters")
    .optional(),
  status: z
    .nativeEnum(TaskStatus, {
      message: "Status must be one of: TODO, IN_PROGRESS, DONE",
    })
    .optional(),
  priority: z
    .nativeEnum(TaskPriority, {
      message: "Priority must be one of: LOW, MEDIUM, HIGH",
    })
    .optional(),
  dueDate: isoDateString.optional(),
});

/**
 * Schema for full task replacement (PUT).
 * All user-editable fields are required except description and dueDate.
 */
export const updateTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(60, "Title must not exceed 60 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description must not exceed 500 characters")
    .optional(),
  status: z.nativeEnum(TaskStatus, {
    message: "Status must be one of: TODO, IN_PROGRESS, DONE",
  }),
  priority: z.nativeEnum(TaskPriority, {
    message: "Priority must be one of: LOW, MEDIUM, HIGH",
  }),
  dueDate: isoDateString.optional(),
});

/**
 * Schema for partial task update (PATCH).
 * All fields are optional — only provided fields will be updated.
 */
export const patchTaskSchema = updateTaskSchema.partial();

/**
 * Schema for validating task list query parameters.
 * Supports filtering by status, priority, date ranges, partial title search, and pagination.
 */
export const taskQuerySchema = z.object({
  status: z
    .nativeEnum(TaskStatus, {
      message: "Status must be one of: TODO, IN_PROGRESS, DONE",
    })
    .optional(),
  priority: z
    .nativeEnum(TaskPriority, {
      message: "Priority must be one of: LOW, MEDIUM, HIGH",
    })
    .optional(),
  dueBefore: isoDateString.optional(),
  dueAfter: isoDateString.optional(),
  createdBefore: isoDateString.optional(),
  createdAfter: isoDateString.optional(),
  updatedBefore: isoDateString.optional(),
  updatedAfter: isoDateString.optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

/**
 * Schema for validating the :id route parameter as a valid UUID.
 */
export const uuidParamSchema = z.object({
  id: z
    .string()
    .uuid({ message: "Invalid task ID format — must be a valid UUID" }),
});
