import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
        404 • Page Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        Route does not exist
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you requested could not be found in this Next.js App Router
        application.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Back to Task Board
        </Link>
      </div>
    </div>
  );
}
