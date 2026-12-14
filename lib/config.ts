import path from "node:path";

/**
 * Server-only configuration for file-based storage and API behavior.
 */
export function getServerConfig() {
  const configuredPath = process.env.TASKS_DATA_FILE?.trim();
  const dataFilePath = configuredPath
    ? path.resolve(/*turbopackIgnore: true*/ process.cwd(), configuredPath)
    : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "tasks.json");

  return {
    dataFilePath,
    nodeEnv: process.env.NODE_ENV ?? "development",
  };
}
