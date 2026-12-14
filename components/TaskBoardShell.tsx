import { connection } from "next/server";
import { listTasks } from "@/lib/task-store";
import TaskDashboard from "./TaskDashboard";

/**
 * Async Server Component that opts into request-time rendering via connection()
 * (required under Next.js 16 cacheComponents) and passes live persisted tasks
 * to the interactive Client Component dashboard.
 */
export default async function TaskBoardShell() {
  await connection();
  const initialTasks = await listTasks();
  return <TaskDashboard initialTasks={initialTasks} />;
}
