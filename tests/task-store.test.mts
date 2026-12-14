import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  TaskStorageError,
  computeTaskStats,
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from "../lib/task-store.ts";

describe("task-store CRUD persistence", () => {
  let tempDir: string;
  let tempFile: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "smart-tasks-test-"));
    tempFile = path.join(tempDir, "tasks.json");
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("seeds initial tasks when storage file does not exist yet", async () => {
    const tasks = await listTasks(tempFile);
    assert.equal(tasks.length, 3);
    const stats = computeTaskStats(tasks);
    assert.equal(stats.total, 3);
    assert.equal(stats.completed, 1);
  });

  it("creates, reads, updates status, and deletes a task", async () => {
    const created = await createTask(
      {
        title: "Verify CRUD lifecycle",
        description: "Test create, read, update, delete",
        priority: "high",
        status: "pending",
        category: "Testing",
        dueDate: "2026-12-25",
      },
      tempFile,
    );

    assert.ok(created.id);
    assert.equal(created.completedAt, null);

    const fetched = await getTaskById(created.id, tempFile);
    assert.equal(fetched?.title, "Verify CRUD lifecycle");

    const completed = await updateTask(
      created.id,
      { status: "completed", title: "Verify CRUD lifecycle (done)" },
      tempFile,
    );
    assert.equal(completed?.status, "completed");
    assert.ok(completed?.completedAt);

    const reopened = await updateTask(
      created.id,
      { status: "in_progress" },
      tempFile,
    );
    assert.equal(reopened?.status, "in_progress");
    assert.equal(reopened?.completedAt, null);

    const deleted = await deleteTask(created.id, tempFile);
    assert.equal(deleted?.id, created.id);

    const afterDelete = await getTaskById(created.id, tempFile);
    assert.equal(afterDelete, null);
  });

  it("returns null when updating or deleting a non-existent task ID", async () => {
    const updated = await updateTask(
      "missing-id",
      { status: "completed" },
      tempFile,
    );
    assert.equal(updated, null);

    const deleted = await deleteTask("missing-id", tempFile);
    assert.equal(deleted, null);
  });

  it("throws TaskStorageError on corrupted JSON storage", async () => {
    await fs.writeFile(tempFile, "{ invalid json", "utf-8");
    await assert.rejects(() => listTasks(tempFile), TaskStorageError);
  });
});
