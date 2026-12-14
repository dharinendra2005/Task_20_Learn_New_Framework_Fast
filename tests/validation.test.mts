import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from "../lib/validation.ts";

describe("validateCreateTaskInput", () => {
  it("accepts a valid payload and applies defaults and trimming", () => {
    const result = validateCreateTaskInput({
      title: "  Learn Next.js App Router  ",
      description: "  Read official docs and build CRUD API  ",
      priority: "high",
      category: "  Framework ",
      dueDate: "2026-12-20",
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.title, "Learn Next.js App Router");
      assert.equal(
        result.data.description,
        "Read official docs and build CRUD API",
      );
      assert.equal(result.data.priority, "high");
      assert.equal(result.data.status, "pending");
      assert.equal(result.data.category, "Framework");
      assert.equal(result.data.dueDate, "2026-12-20");
    }
  });

  it("rejects short titles, invalid priority, and impossible calendar dates", () => {
    const result = validateCreateTaskInput({
      title: "ab",
      priority: "urgent",
      dueDate: "2026-02-30",
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.ok(result.details.title);
      assert.ok(result.details.priority);
      assert.ok(result.details.dueDate);
    }
  });

  it("rejects non-object request payloads", () => {
    const result = validateCreateTaskInput(["not", "an", "object"]);
    assert.equal(result.ok, false);
  });
});

describe("validateUpdateTaskInput", () => {
  it("accepts partial updates for status and priority", () => {
    const result = validateUpdateTaskInput({
      status: "completed",
      priority: "low",
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.status, "completed");
      assert.equal(result.data.priority, "low");
    }
  });

  it("rejects empty update objects", () => {
    const result = validateUpdateTaskInput({});
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /at least one field/i);
    }
  });

  it("rejects invalid status values", () => {
    const result = validateUpdateTaskInput({ status: "archived" });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.ok(result.details.status);
    }
  });
});
