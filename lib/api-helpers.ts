import { NextResponse } from "next/server";
import { TaskStorageError } from "./task-store.ts";

/**
 * Safely parses a JSON request body, returning either the parsed value
 * or a 400 Bad Request NextResponse.
 */
export async function parseJsonBody(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data: unknown = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON payload. Please send valid JSON." },
        { status: 400 },
      ),
    };
  }
}

/**
 * Maps unexpected storage or server errors to clean JSON error responses
 * without leaking internal stack traces.
 */
export function handleApiError(error: unknown): NextResponse {
  if (error instanceof TaskStorageError) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  console.error("Unhandled API error:", error);
  return NextResponse.json(
    { error: "An unexpected server error occurred. Please try again." },
    { status: 500 },
  );
}
