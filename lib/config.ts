import path from "node:path";

/**
 * Public configuration safe for Client Components.
 * Next.js requires static `process.env.NEXT_PUBLIC_*` property lookups
 * so values can be inlined at build time.
 */
export const publicConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Smart Task Manager",
  maxTitleLength: Number(process.env.NEXT_PUBLIC_MAX_TITLE_LENGTH) || 100,
} as const;

/**
 * Server-only configuration for file-based storage and API behavior.
 */
export function getServerConfig() {
  const configuredPath = process.env.TASKS_DATA_FILE?.trim();
  const dataFilePath = configuredPath
    ? path.resolve(process.cwd(), configuredPath)
    : path.join(process.cwd(), "data", "tasks.json");

  return {
    dataFilePath,
    nodeEnv: process.env.NODE_ENV ?? "development",
  };
}
