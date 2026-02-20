/**
 * Task Status Enum
 * Represents the lifecycle state of a task.
 */
export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  DONE = "DONE",
}

/**
 * Task Priority Enum
 * Represents the urgency level of a task.
 */
export enum TaskPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}

/**
 * Task Interface
 * Defines the shape of a task entity stored in the system.
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Task Query Filters
 * Used to filter, search, and paginate when listing tasks.
 */
export interface TaskQueryFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  dueBefore?: string;
  dueAfter?: string;
  createdBefore?: string;
  createdAfter?: string;
  updatedBefore?: string;
  updatedAfter?: string;
  search?: string;
  page: number;
  limit: number;
}

/**
 * Paginated Response
 * Generic wrapper for paginated list results.
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
