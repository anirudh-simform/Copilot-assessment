import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/async-handler";
import * as taskService from "../services/task.service";
import { TaskQueryFilters } from "../models/task.model";

/**
 * @description Retrieve a paginated, filtered list of tasks.
 *
 * @route GET /api/tasks
 *
 * @queryParam {string}  [status]        - Filter by task status: TODO, IN_PROGRESS, DONE
 * @queryParam {string}  [priority]      - Filter by priority: LOW, MEDIUM, HIGH
 * @queryParam {string}  [dueBefore]     - Filter tasks due on or before this ISO datetime
 * @queryParam {string}  [dueAfter]      - Filter tasks due on or after this ISO datetime
 * @queryParam {string}  [createdBefore] - Filter tasks created on or before this ISO datetime
 * @queryParam {string}  [createdAfter]  - Filter tasks created on or after this ISO datetime
 * @queryParam {string}  [updatedBefore] - Filter tasks updated on or before this ISO datetime
 * @queryParam {string}  [updatedAfter]  - Filter tasks updated on or after this ISO datetime
 * @queryParam {string}  [search]        - Case-insensitive partial match on task title
 * @queryParam {number}  [page=1]        - Page number for pagination (positive integer)
 * @queryParam {number}  [limit=10]      - Items per page (1–100)
 *
 * @returns {200} PaginatedResponse<Task> — { data: Task[], total: number, page: number, limit: number }
 * @returns {400} Validation error if query parameters are invalid
 */
export const getAllTasks = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const filters = req.query as unknown as TaskQueryFilters;
    const result = taskService.getAllTasks(filters);
    res.status(200).json(result);
  },
);

/**
 * @description Retrieve a single task by its UUID.
 *
 * @route GET /api/tasks/:id
 *
 * @param {string} id - The UUID of the task (route parameter)
 *
 * @returns {200} Task — The requested task object
 * @returns {400} Validation error if the ID is not a valid UUID
 * @returns {404} AppError if no task exists with the given ID
 */
export const getTaskById = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const task = taskService.getTaskById(req.params.id);
    res.status(200).json(task);
  },
);

/**
 * @description Create a new task.
 * Generates a UUID, applies defaults (status: TODO, priority: MEDIUM),
 * and sets createdAt/updatedAt timestamps automatically.
 *
 * @route POST /api/tasks
 *
 * @body {string}  title                   - Task title (3–100 characters, required)
 * @body {string}  [description]           - Task description (max 500 characters)
 * @body {string}  [status="TODO"]         - Initial status: TODO, IN_PROGRESS, DONE
 * @body {string}  [priority="MEDIUM"]     - Priority level: LOW, MEDIUM, HIGH
 * @body {string}  [dueDate]              - Due date as ISO 8601 datetime string
 *
 * @returns {201} Task — The newly created task
 * @returns {400} Validation error if the request body is invalid
 */
export const createTask = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const task = taskService.createTask(req.body);
    res.status(201).json(task);
  },
);

/**
 * @description Fully replace an existing task (PUT semantics).
 * The original id and createdAt are preserved; updatedAt is refreshed.
 * Fields not included in the body will be removed (set to undefined).
 *
 * @route PUT /api/tasks/:id
 *
 * @param {string}  id                  - The UUID of the task (route parameter)
 * @body  {string}  title               - Task title (3–100 characters, required)
 * @body  {string}  [description]       - Task description (max 500 characters)
 * @body  {string}  status              - Status: TODO, IN_PROGRESS, DONE (required)
 * @body  {string}  priority            - Priority: LOW, MEDIUM, HIGH (required)
 * @body  {string}  [dueDate]           - Due date as ISO 8601 datetime string
 *
 * @returns {200} Task — The fully replaced task
 * @returns {400} Validation error if ID or body is invalid
 * @returns {404} AppError if no task exists with the given ID
 */
export const updateTask = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const task = taskService.updateTask(req.params.id, req.body);
    res.status(200).json(task);
  },
);

/**
 * @description Partially update an existing task (PATCH semantics).
 * Only the fields provided in the body are updated; all other fields
 * remain unchanged. updatedAt is refreshed automatically.
 *
 * @route PATCH /api/tasks/:id
 *
 * @param {string}  id                  - The UUID of the task (route parameter)
 * @body  {string}  [title]             - Task title (3–100 characters)
 * @body  {string}  [description]       - Task description (max 500 characters)
 * @body  {string}  [status]            - Status: TODO, IN_PROGRESS, DONE
 * @body  {string}  [priority]          - Priority: LOW, MEDIUM, HIGH
 * @body  {string}  [dueDate]           - Due date as ISO 8601 datetime string
 *
 * @returns {200} Task — The partially updated task
 * @returns {400} Validation error if ID or body is invalid
 * @returns {404} AppError if no task exists with the given ID
 */
export const patchTask = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const task = taskService.patchTask(req.params.id, req.body);
    res.status(200).json(task);
  },
);

/**
 * @description Delete a task by its UUID.
 * Returns 204 No Content on success.
 *
 * @route DELETE /api/tasks/:id
 *
 * @param {string} id - The UUID of the task (route parameter)
 *
 * @returns {204} No Content — Task successfully deleted
 * @returns {400} Validation error if the ID is not a valid UUID
 * @returns {404} AppError if no task exists with the given ID
 */
export const deleteTask = asyncHandler(
  async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
    taskService.deleteTask(req.params.id);
    res.status(204).send();
  },
);
