import { Request, Response, NextFunction } from "express";
import { TaskPriority, TaskStatus } from "../models/task.model";
import { taskRepository } from "../repositories/task.repository";
import { AppError } from "../errors/app-error";

/**
 * Maximum number of days into the future that a HIGH-priority task's
 * due date is allowed to be.
 */
const HIGH_PRIORITY_DUE_DATE_MAX_DAYS = 7;

/**
 * validateTaskNotDone
 *
 * Middleware that prevents editing a task whose current status is DONE.
 * A PATCH that *transitions* a non-done task to DONE is allowed;
 * only already-done tasks are blocked from further edits.
 *
 * Applies to: PUT /:id, PATCH /:id
 */
export const validateTaskNotDone = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const { id } = req.params;

  const existing = taskRepository.findById(id);
  if (!existing) {
    // Let downstream service handle the 404
    return next();
  }

  if (existing.status === TaskStatus.DONE) {
    throw new AppError("Completed tasks cannot be edited", 422);
  }

  next();
};

/**
 * validateHighPriorityDueDate
 *
 * Middleware that enforces: if a task's effective priority is HIGH,
 * it must have a dueDate that falls within 7 days from now.
 *
 * For POST requests the body is used directly.
 * For PUT / PATCH requests the incoming body is merged with the
 * existing task so that partial updates are validated correctly
 * (e.g. PATCH sends only priority:"HIGH" — the existing dueDate
 * is considered, and vice-versa).
 *
 * Applies to: POST /, PUT /:id, PATCH /:id
 */
export const validateHighPriorityDueDate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  let effectivePriority: string | undefined = req.body.priority;
  let effectiveDueDate: string | undefined = req.body.dueDate;

  // For update routes, merge with existing task data
  const taskId = req.params?.id;
  if (taskId) {
    const existing = taskRepository.findById(taskId);
    if (existing) {
      effectivePriority = effectivePriority ?? existing.priority;
      effectiveDueDate = effectiveDueDate ?? existing.dueDate;
    }
  }

  // Rule only applies when effective priority is HIGH
  if (effectivePriority !== TaskPriority.HIGH) {
    return next();
  }

  // HIGH priority tasks must have a due date
  if (!effectiveDueDate) {
    throw new AppError(
      "High priority tasks must have a due date within 7 days",
      422,
    );
  }

  // HIGH priority tasks' due date must be within 7 days from now
  const now = new Date();
  const dueDate = new Date(effectiveDueDate);
  const maxDate = new Date(now);
  maxDate.setDate(maxDate.getDate() + HIGH_PRIORITY_DUE_DATE_MAX_DAYS);

  if (dueDate.getTime() > maxDate.getTime()) {
    throw new AppError(
      "High priority tasks must have a due date within 7 days",
      422,
    );
  }

  next();
};
