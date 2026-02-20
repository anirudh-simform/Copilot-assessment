import { Router } from "express";
import { validate } from "../middleware/validate.middleware";
import {
  validateTaskNotDone,
  validateHighPriorityDueDate,
} from "../middleware/taskBusinessRules.middleware";
import {
  createTaskSchema,
  updateTaskSchema,
  patchTaskSchema,
  taskQuerySchema,
  uuidParamSchema,
} from "../validators/task.validator";
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  patchTask,
  deleteTask,
} from "../controllers/task.controller";

const router = Router();

/**
 * GET /api/tasks
 * List all tasks with optional filtering, search, and pagination.
 */
router.get("/", validate(taskQuerySchema, "query"), getAllTasks);

/**
 * GET /api/tasks/:id
 * Retrieve a single task by UUID.
 */
router.get("/:id", validate(uuidParamSchema, "params"), getTaskById);

/**
 * POST /api/tasks
 * Create a new task.
 */
router.post(
  "/",
  validate(createTaskSchema, "body"),
  validateHighPriorityDueDate,
  createTask,
);

/**
 * PUT /api/tasks/:id
 * Fully replace an existing task.
 */
router.put(
  "/:id",
  validate(uuidParamSchema, "params"),
  validate(updateTaskSchema, "body"),
  validateTaskNotDone,
  validateHighPriorityDueDate,
  updateTask,
);

/**
 * PATCH /api/tasks/:id
 * Partially update an existing task.
 */
router.patch(
  "/:id",
  validate(uuidParamSchema, "params"),
  validate(patchTaskSchema, "body"),
  validateTaskNotDone,
  validateHighPriorityDueDate,
  patchTask,
);

/**
 * DELETE /api/tasks/:id
 * Delete a task by UUID.
 */
router.delete("/:id", validate(uuidParamSchema, "params"), deleteTask);

export default router;
