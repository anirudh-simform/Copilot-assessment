import { Task } from "../models/task.model";

/**
 * TaskRepository
 * In-memory data access layer for Task entities.
 * Uses a Map<string, Task> for O(1) lookups by ID.
 * Easily replaceable with a database-backed implementation later.
 */
class TaskRepository {
  private tasks: Map<string, Task> = new Map();

  /**
   * Retrieve all tasks as an array.
   * @returns Array of all stored tasks
   */
  findAll(): Task[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Find a single task by its ID.
   * @param id - The UUID of the task
   * @returns The task if found, or undefined
   */
  findById(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  /**
   * Store a new task.
   * @param task - The complete task object to store
   * @returns The stored task
   */
  create(task: Task): Task {
    this.tasks.set(task.id, task);
    return task;
  }

  /**
   * Update an existing task with partial data.
   * @param id - The UUID of the task to update
   * @param data - Partial task fields to merge
   * @returns The updated task if found, or undefined
   */
  update(id: string, data: Partial<Task>): Task | undefined {
    const existing = this.tasks.get(id);
    if (!existing) {
      return undefined;
    }
    const updated: Task = { ...existing, ...data };
    this.tasks.set(id, updated);
    return updated;
  }

  /**
   * Delete a task by its ID.
   * @param id - The UUID of the task to delete
   * @returns True if the task was deleted, false if not found
   */
  delete(id: string): boolean {
    return this.tasks.delete(id);
  }

  /**
   * Remove all tasks from the store.
   * Primarily used for test teardown.
   */
  clear(): void {
    this.tasks.clear();
  }
}

/** Singleton repository instance shared across the application */
export const taskRepository = new TaskRepository();
