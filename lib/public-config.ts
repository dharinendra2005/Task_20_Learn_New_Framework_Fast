/**
 * Public configuration safe for Client Components.
 * Next.js requires static `process.env.NEXT_PUBLIC_*` property lookups
 * so values can be inlined at build time.
 */
export const publicConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Smart Task Manager",
  maxTitleLength: Number(process.env.NEXT_PUBLIC_MAX_TITLE_LENGTH) || 100,
} as const;
