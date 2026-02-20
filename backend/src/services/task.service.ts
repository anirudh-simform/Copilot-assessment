import { v4 as uuidv4 } from "uuid";
import {
  Task,
  TaskStatus,
  TaskPriority,
  TaskQueryFilters,
  PaginatedResponse,
} from "../models/task.model";
import { taskRepository } from "../repositories/task.repository";
import { AppError } from "../errors/app-error";

/**
 * TaskService
 * Business logic layer for task operations.
 * Handles UUID generation, default values, filtering, search, and pagination.
 */

/**
 * Retrieve a paginated and filtered list of tasks.
 *
 * Supports:
 * - Exact match filtering on status and priority
 * - Range filtering on dueDate (dueAfter / dueBefore)
 * - Range filtering on createdAt (createdAfter / createdBefore)
 * - Range filtering on updatedAt (updatedAfter / updatedBefore)
 * - Case-insensitive partial search on title
 * - Pagination via page and limit
 * - Results sorted by createdAt descending (newest first)
 *
 * @param filters - Validated query filters
 * @returns Paginated response with matching tasks
 */
export const getAllTasks = (
  filters: TaskQueryFilters,
): PaginatedResponse<Task> => {
  let tasks = taskRepository.findAll();

  // --- Exact match filters ---
  if (filters.status) {
    tasks = tasks.filter((t) => t.status === filters.status);
  }
  if (filters.priority) {
    tasks = tasks.filter((t) => t.priority === filters.priority);
  }

  // --- Date range filters: dueDate ---
  if (filters.dueAfter) {
    const after = new Date(filters.dueAfter).getTime();
    tasks = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate).getTime() >= after,
    );
  }
  if (filters.dueBefore) {
    const before = new Date(filters.dueBefore).getTime();
    tasks = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate).getTime() <= before,
    );
  }

  // --- Date range filters: createdAt ---
  if (filters.createdAfter) {
    const after = new Date(filters.createdAfter).getTime();
    tasks = tasks.filter((t) => new Date(t.createdAt).getTime() >= after);
  }
  if (filters.createdBefore) {
    const before = new Date(filters.createdBefore).getTime();
    tasks = tasks.filter((t) => new Date(t.createdAt).getTime() <= before);
  }

  // --- Date range filters: updatedAt ---
  if (filters.updatedAfter) {
    const after = new Date(filters.updatedAfter).getTime();
    tasks = tasks.filter((t) => new Date(t.updatedAt).getTime() >= after);
  }
  if (filters.updatedBefore) {
    const before = new Date(filters.updatedBefore).getTime();
    tasks = tasks.filter((t) => new Date(t.updatedAt).getTime() <= before);
  }

  // --- Partial title search (case-insensitive) ---
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    tasks = tasks.filter((t) => t.title.toLowerCase().includes(searchLower));
  }

  // --- Sort by createdAt descending (newest first) ---
  tasks.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  // --- Pagination ---
  const total = tasks.length;
  const start = (filters.page - 1) * filters.limit;
  const paginated = tasks.slice(start, start + filters.limit);

  return {
    data: paginated,
    total,
    page: filters.page,
    limit: filters.limit,
  };
};

/**
 * Retrieve a single task by its ID.
 *
 * @param id - UUID of the task
 * @returns The found task
 * @throws AppError 404 if the task does not exist
 */
export const getTaskById = (id: string): Task => {
  const task = taskRepository.findById(id);
  if (!task) {
    throw new AppError("Task not found", 404);
  }
  return task;
};

/**
 * Create a new task.
 * Generates a UUID, applies defaults for status (TODO) and priority (MEDIUM),
 * and sets createdAt/updatedAt timestamps.
 *
 * @param input - Validated create payload (title required, others optional)
 * @returns The newly created task
 */
export const createTask = (input: {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
}): Task => {
  const now = new Date().toISOString();
  const task: Task = {
    id: uuidv4(),
    title: input.title,
    description: input.description,
    status: input.status ?? TaskStatus.TODO,
    priority: input.priority ?? TaskPriority.MEDIUM,
    dueDate: input.dueDate,
    createdAt: now,
    updatedAt: now,
  };
  return taskRepository.create(task);
};

/**
 * Fully replace an existing task (PUT semantics).
 * Preserves the original id and createdAt; refreshes updatedAt.
 *
 * @param id - UUID of the task to replace
 * @param input - Validated full replacement payload
 * @returns The updated task
 * @throws AppError 404 if the task does not exist
 */
export const updateTask = (
  id: string,
  input: {
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string;
  },
): Task => {
  const existing = taskRepository.findById(id);
  if (!existing) {
    throw new AppError("Task not found", 404);
  }

  const updated: Task = {
    id: existing.id,
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  return taskRepository.update(id, updated) as Task;
};

/**
 * Partially update an existing task (PATCH semantics).
 * Only the provided fields are merged; unspecified fields remain unchanged.
 * Refreshes updatedAt.
 *
 * @param id - UUID of the task to patch
 * @param input - Validated partial update payload
 * @returns The patched task
 * @throws AppError 404 if the task does not exist
 */
export const patchTask = (
  id: string,
  input: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
  }>,
): Task => {
  const existing = taskRepository.findById(id);
  if (!existing) {
    throw new AppError("Task not found", 404);
  }

  const patched = taskRepository.update(id, {
    ...input,
    updatedAt: new Date().toISOString(),
  });

  return patched as Task;
};

/**
 * Delete a task by its ID.
 *
 * @param id - UUID of the task to delete
 * @throws AppError 404 if the task does not exist
 */
export const deleteTask = (id: string): void => {
  const deleted = taskRepository.delete(id);
  if (!deleted) {
    throw new AppError("Task not found", 404);
  }
};
