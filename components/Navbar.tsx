"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { publicConfig } from "@/lib/public-config";

const NAV_ITEMS = [
  { href: "/", label: "Task Board" },
  { href: "/learn", label: "Next.js Guide" },
] as const;

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm transition group-hover:bg-indigo-700">
            ST
          </span>
          <div>
            <p className="text-base font-semibold tracking-tight text-slate-900">
              {publicConfig.appName}
            </p>
            <p className="text-xs text-slate-500">
              Task 20 • Next.js App Router
            </p>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
