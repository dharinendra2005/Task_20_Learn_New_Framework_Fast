import { Suspense } from "react";
import TaskBoardShell from "@/components/TaskBoardShell";

function TaskBoardFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-20 rounded-2xl border border-slate-200 bg-white p-4"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6" />
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
            Internship Task 20 • Smart Task Manager
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Tasks with Full-Stack Next.js
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Server-rendered initial data, App Router REST API endpoints, and
            validated persistent JSON storage.
          </p>
        </div>
      </section>

      <Suspense fallback={<TaskBoardFallback />}>
        <TaskBoardShell />
      </Suspense>
    </div>
  );
}
