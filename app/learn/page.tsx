import Link from "next/link";

const CONCEPTS = [
  {
    title: "App Router & File-System Routing",
    description:
      "Pages live under app/**/page.tsx and share root/nested wrappers via layout.tsx. Navigating between / and /learn uses Next.js <Link> for client-side transitions without full page reloads.",
  },
  {
    title: "Server vs. Client Components",
    description:
      "Components are Server Components by default (app/page.tsx, TaskBoardShell.tsx). Interactive components that use React state or browser events opt in with 'use client' (TaskDashboard.tsx, TaskForm.tsx).",
  },
  {
    title: "Route Handlers (API Endpoints)",
    description:
      "REST endpoints live in app/api/tasks/route.ts and app/api/tasks/[id]/route.ts using Web Request/NextResponse. Dynamic route params are awaited as Promises (await context.params) in Next.js 15+.",
  },
  {
    title: "Cache Components & Suspense",
    description:
      "With cacheComponents: true in Next.js 16, request-time Server Components call connection() inside a <Suspense> boundary so a static shell streams immediately while live tasks load.",
  },
  {
    title: "Error Boundaries & Validation",
    description:
      "Expected validation failures return structured 400 JSON responses with field details, while unexpected rendering errors are caught by app/error.tsx using Next.js 16 retry().",
  },
] as const;

const ENDPOINTS = [
  { method: "GET", path: "/api/health", summary: "Service health check" },
  {
    method: "GET",
    path: "/api/tasks",
    summary: "List tasks (supports ?status=, ?priority=, ?q=)",
  },
  {
    method: "POST",
    path: "/api/tasks",
    summary: "Create and validate a new task",
  },
  {
    method: "GET",
    path: "/api/tasks/[id]",
    summary: "Fetch a single task by UUID",
  },
  {
    method: "PATCH",
    path: "/api/tasks/[id]",
    summary: "Update task fields or completion status",
  },
  {
    method: "DELETE",
    path: "/api/tasks/[id]",
    summary: "Remove a task by UUID",
  },
] as const;

export default function LearnPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
          Architecture &amp; Learning Summary
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          How Next.js 16 Powers Smart Task Manager
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          This route demonstrates multi-page App Router navigation alongside
          the core Next.js concepts learned during Internship Task 20 and
          verified against official Next.js 16.5.1 documentation.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Open Task Board
          </Link>
          <a
            href="/api/health"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Inspect /api/health JSON
          </a>
          <a
            href="/api/tasks"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Inspect /api/tasks JSON
          </a>
        </div>
      </section>

      <section aria-labelledby="concepts-heading" className="space-y-4">
        <h2
          id="concepts-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Core Framework Concepts Applied
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONCEPTS.map((concept) => (
            <article
              key={concept.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {concept.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {concept.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="endpoints-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2
          id="endpoints-heading"
          className="text-lg font-semibold text-slate-900"
        >
          App Router REST API Endpoints
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4">Endpoint</th>
                <th className="py-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ENDPOINTS.map((ep) => (
                <tr key={`${ep.method}-${ep.path}`}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-indigo-700">
                    {ep.method}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-800">
                    {ep.path}
                  </td>
                  <td className="py-2.5 text-slate-600">{ep.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
