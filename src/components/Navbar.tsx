"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const canGoBack = pathname !== "/";

  return (
    <nav className="w-full bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {canGoBack && (
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 text-sm hover:bg-slate-50 hover:-translate-y-0.5 transition"
              aria-label="Go back"
            >
              ←
            </button>
          )}

          <Link
            href="/"
            className="text-xl font-bold text-sky-600 tracking-tight hover:opacity-90 transition"
          >
            CareerRoad
          </Link>
        </div>

        <div className="hidden md:flex gap-4 items-center text-sm">
          <Link href="/courses" className="hover:text-sky-600 transition-colors">
            Courses
          </Link>
          <Link
            href="/auth"
            className="px-3 py-1 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            Login
          </Link>
          <Link
            href="/auth"
            className="px-3 py-1 rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          >
            Get started
          </Link>
        </div>
      </div>
    </nav>
  );
}
