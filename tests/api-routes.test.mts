import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Could not allocate a free TCP port."));
        return;
      }
      const { port } = address;
      server.close(() => resolve(port));
    });
    server.on("error", reject);
  });
}

async function waitForServer(baseUrl: string, timeoutMs = 20000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Next.js server did not become ready within ${timeoutMs}ms`);
}

describe("Next.js App Router E2E API and Page Tests", () => {
  let tempDir: string;
  let baseUrl: string;
  let serverProc: ChildProcess;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "smart-tasks-e2e-"));
    const tempFile = path.join(tempDir, "tasks.json");
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;

    const nextBin = path.join(
      process.cwd(),
      "node_modules",
      "next",
      "dist",
      "bin",
      "next",
    );

    serverProc = spawn(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          TASKS_DATA_FILE: tempFile,
        },
        stdio: "pipe",
      },
    );

    await waitForServer(baseUrl);
  });

  after(async () => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill();
    }
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("renders main page (/), guide page (/learn), and 404 page", async () => {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /Smart Task Manager/);

    const learnRes = await fetch(`${baseUrl}/learn`);
    assert.equal(learnRes.status, 200);
    const learnHtml = await learnRes.text();
    assert.match(learnHtml, /How Next\.js 16 Powers Smart Task Manager/);

    const missingRes = await fetch(`${baseUrl}/non-existent-route`);
    assert.equal(missingRes.status, 404);
  });

  it("returns healthy status from GET /api/health", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.framework, "Next.js App Router");
  });

  it("executes full CRUD lifecycle over HTTP", async () => {
    // 1. Read initial seeded tasks
    const listRes = await fetch(`${baseUrl}/api/tasks`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.tasks.length, 3);
    assert.equal(listBody.stats.total, 3);

    // 2. Create a new task
    const createRes = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Document Next.js learning log",
        description: "Record AI explanations and verified official docs",
        priority: "high",
        category: "Docs",
        dueDate: "2026-12-22",
      }),
    });
    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    const taskId = createdBody.task.id as string;
    assert.equal(createdBody.task.status, "pending");

    // 3. Filter tasks via query params
    const filteredRes = await fetch(
      `${baseUrl}/api/tasks?q=learning%20log&priority=high`,
    );
    assert.equal(filteredRes.status, 200);
    const filteredBody = await filteredRes.json();
    assert.equal(filteredBody.tasks.length, 1);
    assert.equal(filteredBody.tasks[0].id, taskId);

    // 4. Read single task
    const singleRes = await fetch(`${baseUrl}/api/tasks/${taskId}`);
    assert.equal(singleRes.status, 200);

    // 5. Update task status to completed
    const patchRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    assert.equal(patchRes.status, 200);
    const patchedBody = await patchRes.json();
    assert.equal(patchedBody.task.status, "completed");
    assert.ok(patchedBody.task.completedAt);

    // 6. Delete task
    const deleteRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
      method: "DELETE",
    });
    assert.equal(deleteRes.status, 200);

    // 7. Verify deleted task returns 404
    const afterDeleteRes = await fetch(`${baseUrl}/api/tasks/${taskId}`);
    assert.equal(afterDeleteRes.status, 404);
  });

  it("handles invalid JSON, validation errors, and invalid filters cleanly", async () => {
    const badJsonRes = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ broken json",
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = await badJsonRes.json();
    assert.match(badJsonBody.error, /invalid json/i);

    const invalidInputRes = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "ab", priority: "urgent" }),
    });
    assert.equal(invalidInputRes.status, 400);
    const invalidInputBody = await invalidInputRes.json();
    assert.ok(invalidInputBody.details.title);
    assert.ok(invalidInputBody.details.priority);

    const invalidFilterRes = await fetch(`${baseUrl}/api/tasks?status=unknown`);
    assert.equal(invalidFilterRes.status, 400);
  });
});
