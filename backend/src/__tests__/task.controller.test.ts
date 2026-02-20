import request from "supertest";
import app from "../app";
import { taskRepository } from "../repositories/task.repository";
import { TaskStatus, TaskPriority } from "../models/task.model";

/**
 * Comprehensive unit tests for the Task Management API.
 * Uses Supertest to make HTTP requests against the Express app
 * without starting the server.
 */

// Helper to create a task and return the response body
const createSampleTask = async (overrides: Record<string, unknown> = {}) => {
  const payload = {
    title: "Sample Task",
    description: "A sample task for testing",
    ...overrides,
  };
  const res = await request(app).post("/api/tasks").send(payload);
  return res.body;
};

describe("Task Management API", () => {
  // Clear the in-memory store before each test for isolation
  beforeEach(() => {
    taskRepository.clear();
  });

  // ─────────────────────────────────────────────
  // POST /api/tasks — Create Task
  // ─────────────────────────────────────────────
  describe("POST /api/tasks", () => {
    it("should create a task with defaults and return 201", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "My New Task" });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        title: "My New Task",
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      });
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
      expect(res.body.updatedAt).toBeDefined();
    });

    it("should create a task with all optional fields", async () => {
      const dueDate = "2026-03-01T12:00:00.000Z";
      const res = await request(app).post("/api/tasks").send({
        title: "Full Task",
        description: "All fields provided",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate,
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        title: "Full Task",
        description: "All fields provided",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate,
      });
    });

    it("should return 400 when title is missing", async () => {
      const res = await request(app).post("/api/tasks").send({});

      expect(res.status).toBe(400);
      expect(res.body.error.message).toBe("Validation failed");
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "title" })]),
      );
    });

    it("should return 400 when title is too short", async () => {
      const res = await request(app).post("/api/tasks").send({ title: "ab" });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "title",
            message: expect.stringContaining("at least 3"),
          }),
        ]),
      );
    });

    it("should return 400 when title exceeds 100 characters", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "x".repeat(101) });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "title",
            message: expect.stringContaining("100"),
          }),
        ]),
      );
    });

    it("should return 400 for invalid status enum", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "Valid Title", status: "INVALID" });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "status" })]),
      );
    });

    it("should return 400 for invalid priority enum", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "Valid Title", priority: "URGENT" });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "priority" }),
        ]),
      );
    });

    it("should return 400 for invalid dueDate format", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "Valid Title", dueDate: "not-a-date" });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "dueDate" })]),
      );
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/tasks — List Tasks
  // ─────────────────────────────────────────────
  describe("GET /api/tasks", () => {
    it("should return an empty paginated response when no tasks exist", async () => {
      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
      });
    });

    it("should return all tasks in paginated format", async () => {
      await createSampleTask({ title: "Task One" });
      await createSampleTask({ title: "Task Two" });

      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.total).toBe(2);
      expect(res.body.page).toBe(1);
      expect(res.body.limit).toBe(10);
    });

    it("should filter by status", async () => {
      await createSampleTask({ title: "Todo Task", status: TaskStatus.TODO });
      await createSampleTask({ title: "Done Task", status: TaskStatus.DONE });

      const res = await request(app)
        .get("/api/tasks")
        .query({ status: TaskStatus.DONE });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].status).toBe(TaskStatus.DONE);
    });

    it("should filter by priority", async () => {
      await createSampleTask({ title: "Low Task", priority: TaskPriority.LOW });
      await createSampleTask({
        title: "High Task",
        priority: TaskPriority.HIGH,
      });

      const res = await request(app)
        .get("/api/tasks")
        .query({ priority: TaskPriority.HIGH });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].priority).toBe(TaskPriority.HIGH);
    });

    it("should filter by dueDate range (dueAfter / dueBefore)", async () => {
      await createSampleTask({
        title: "Early",
        dueDate: "2026-01-01T00:00:00.000Z",
      });
      await createSampleTask({
        title: "Middle",
        dueDate: "2026-06-15T00:00:00.000Z",
      });
      await createSampleTask({
        title: "Late",
        dueDate: "2026-12-31T00:00:00.000Z",
      });

      const res = await request(app).get("/api/tasks").query({
        dueAfter: "2026-03-01T00:00:00.000Z",
        dueBefore: "2026-09-01T00:00:00.000Z",
      });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe("Middle");
    });

    it("should filter by createdAt range (createdAfter / createdBefore)", async () => {
      // Create tasks — they will all have createdAt set to ~now
      await createSampleTask({ title: "Recent Task" });

      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      const oneHourLater = new Date(
        now.getTime() + 60 * 60 * 1000,
      ).toISOString();

      const res = await request(app).get("/api/tasks").query({
        createdAfter: oneHourAgo,
        createdBefore: oneHourLater,
      });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it("should filter by updatedAt range (updatedAfter / updatedBefore)", async () => {
      await createSampleTask({ title: "Updated Task" });

      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      const oneHourLater = new Date(
        now.getTime() + 60 * 60 * 1000,
      ).toISOString();

      const res = await request(app).get("/api/tasks").query({
        updatedAfter: oneHourAgo,
        updatedBefore: oneHourLater,
      });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it("should support partial title search (case-insensitive)", async () => {
      await createSampleTask({ title: "Testing Framework" });
      await createSampleTask({ title: "Deploy to Production" });
      await createSampleTask({ title: "Write Unit Tests" });

      const res = await request(app).get("/api/tasks").query({ search: "te" });

      expect(res.status).toBe(200);
      // "Testing Framework" and "Write Unit Tests" both contain "te"
      expect(res.body.data).toHaveLength(2);
      const titles = res.body.data.map((t: { title: string }) => t.title);
      expect(titles).toContain("Testing Framework");
      expect(titles).toContain("Write Unit Tests");
    });

    it("should paginate results with custom page and limit", async () => {
      // Create 5 tasks
      for (let i = 1; i <= 5; i++) {
        await createSampleTask({ title: `Task ${i}` });
      }

      const res = await request(app)
        .get("/api/tasks")
        .query({ page: 2, limit: 2 });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.total).toBe(5);
      expect(res.body.page).toBe(2);
      expect(res.body.limit).toBe(2);
    });

    it("should return correct total regardless of pagination", async () => {
      for (let i = 1; i <= 15; i++) {
        await createSampleTask({ title: `Task ${i}` });
      }

      const res = await request(app)
        .get("/api/tasks")
        .query({ page: 1, limit: 5 });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.total).toBe(15);
    });

    it("should return empty data for page beyond total", async () => {
      await createSampleTask({ title: "Only Task" });

      const res = await request(app)
        .get("/api/tasks")
        .query({ page: 100, limit: 10 });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.total).toBe(1);
    });

    it("should return empty results when no tasks match filter", async () => {
      await createSampleTask({ title: "My Task", status: TaskStatus.TODO });

      const res = await request(app)
        .get("/api/tasks")
        .query({ status: TaskStatus.DONE });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.total).toBe(0);
    });

    it("should sort tasks by createdAt descending (newest first)", async () => {
      const task1 = await createSampleTask({ title: "First Task" });
      // Small delay to ensure different timestamps
      await new Promise((r) => setTimeout(r, 10));
      const task2 = await createSampleTask({ title: "Second Task" });

      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body.data[0].title).toBe("Second Task");
      expect(res.body.data[1].title).toBe("First Task");
    });
  });

  // ─────────────────────────────────────────────
  // GET /api/tasks/:id — Get Single Task
  // ─────────────────────────────────────────────
  describe("GET /api/tasks/:id", () => {
    it("should return a task by ID with 200", async () => {
      const task = await createSampleTask({ title: "Find Me" });

      const res = await request(app).get(`/api/tasks/${task.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: task.id, title: "Find Me" });
    });

    it("should return 404 for non-existent UUID", async () => {
      const fakeId = "00000000-0000-4000-a000-000000000000";

      const res = await request(app).get(`/api/tasks/${fakeId}`);

      expect(res.status).toBe(404);
      expect(res.body.error.message).toBe("Task not found");
    });

    it("should return 400 for malformed (non-UUID) ID", async () => {
      const res = await request(app).get("/api/tasks/not-a-uuid");

      expect(res.status).toBe(400);
      expect(res.body.error.message).toBe("Validation failed");
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "id" })]),
      );
    });
  });

  // ─────────────────────────────────────────────
  // PUT /api/tasks/:id — Full Replace
  // ─────────────────────────────────────────────
  describe("PUT /api/tasks/:id", () => {
    it("should fully replace a task and return 200", async () => {
      const original = await createSampleTask({
        title: "Original",
        description: "Original description",
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      });

      const res = await request(app).put(`/api/tasks/${original.id}`).send({
        title: "Replaced",
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
      });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Replaced");
      expect(res.body.status).toBe(TaskStatus.DONE);
      expect(res.body.priority).toBe(TaskPriority.HIGH);
      // description was not sent — should be undefined/absent
      expect(res.body.description).toBeUndefined();
    });

    it("should preserve createdAt and refresh updatedAt on PUT", async () => {
      const original = await createSampleTask({ title: "Keep Dates" });

      // Small delay to ensure updatedAt changes
      await new Promise((r) => setTimeout(r, 10));

      const res = await request(app).put(`/api/tasks/${original.id}`).send({
        title: "Updated Dates",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
      });

      expect(res.status).toBe(200);
      expect(res.body.createdAt).toBe(original.createdAt);
      expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThan(
        new Date(original.updatedAt).getTime(),
      );
    });

    it("should return 404 when PUTting a non-existent task", async () => {
      const fakeId = "00000000-0000-4000-a000-000000000000";

      const res = await request(app).put(`/api/tasks/${fakeId}`).send({
        title: "Ghost",
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      });

      expect(res.status).toBe(404);
      expect(res.body.error.message).toBe("Task not found");
    });

    it("should return 400 for PUT with validation errors", async () => {
      const task = await createSampleTask({ title: "Valid Task" });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ title: "ab" }); // title too short + missing required status & priority

      expect(res.status).toBe(400);
      expect(res.body.error.message).toBe("Validation failed");
    });
  });

  // ─────────────────────────────────────────────
  // PATCH /api/tasks/:id — Partial Update
  // ─────────────────────────────────────────────
  describe("PATCH /api/tasks/:id", () => {
    it("should partially update only the provided fields", async () => {
      const original = await createSampleTask({
        title: "Patchable",
        description: "Keep me",
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      });

      const res = await request(app)
        .patch(`/api/tasks/${original.id}`)
        .send({ status: TaskStatus.IN_PROGRESS });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(TaskStatus.IN_PROGRESS);
      // Other fields remain unchanged
      expect(res.body.title).toBe("Patchable");
      expect(res.body.description).toBe("Keep me");
      expect(res.body.priority).toBe(TaskPriority.LOW);
    });

    it("should refresh updatedAt on PATCH", async () => {
      const original = await createSampleTask({ title: "Patch Dates" });

      await new Promise((r) => setTimeout(r, 10));

      const res = await request(app)
        .patch(`/api/tasks/${original.id}`)
        .send({ title: "Patched" });

      expect(res.status).toBe(200);
      expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThan(
        new Date(original.updatedAt).getTime(),
      );
    });

    it("should return 404 when PATCHing a non-existent task", async () => {
      const fakeId = "00000000-0000-4000-a000-000000000000";

      const res = await request(app)
        .patch(`/api/tasks/${fakeId}`)
        .send({ title: "Ghost Patch" });

      expect(res.status).toBe(404);
      expect(res.body.error.message).toBe("Task not found");
    });

    it("should return 400 for PATCH with invalid field values", async () => {
      const task = await createSampleTask({ title: "Valid Task" });

      const res = await request(app)
        .patch(`/api/tasks/${task.id}`)
        .send({ status: "INVALID_STATUS" });

      expect(res.status).toBe(400);
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "status" })]),
      );
    });
  });

  // ─────────────────────────────────────────────
  // DELETE /api/tasks/:id — Delete Task
  // ─────────────────────────────────────────────
  describe("DELETE /api/tasks/:id", () => {
    it("should delete a task and return 204", async () => {
      const task = await createSampleTask({ title: "Delete Me" });

      const res = await request(app).delete(`/api/tasks/${task.id}`);

      expect(res.status).toBe(204);
    });

    it("should confirm task is gone after deletion", async () => {
      const task = await createSampleTask({ title: "Soon Gone" });

      await request(app).delete(`/api/tasks/${task.id}`);

      const getRes = await request(app).get(`/api/tasks/${task.id}`);
      expect(getRes.status).toBe(404);
    });

    it("should return 404 when deleting a non-existent task", async () => {
      const fakeId = "00000000-0000-4000-a000-000000000000";

      const res = await request(app).delete(`/api/tasks/${fakeId}`);

      expect(res.status).toBe(404);
      expect(res.body.error.message).toBe("Task not found");
    });

    it("should return 400 for malformed (non-UUID) ID on delete", async () => {
      const res = await request(app).delete("/api/tasks/bad-id");

      expect(res.status).toBe(400);
      expect(res.body.error.message).toBe("Validation failed");
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "id" })]),
      );
    });
  });
});
