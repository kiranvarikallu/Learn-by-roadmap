import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-gradient-to-r from-sky-50 to-white">
      <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col-reverse md:flex-row items-center gap-10">
        <div className="md:w-1/2">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900">
            Build your career roadmap — <span className="text-sky-600">step by step</span>
          </h1>
          <p className="mt-4 text-slate-600">
            Student-first learning paths, mentor stories, and ultra-low-cost courses to jumpstart your career.
          </p>

          <div className="mt-6 flex gap-3">
            <Link
              href="/auth"
              className="px-5 py-2 rounded-md bg-sky-600 text-white font-medium hover:bg-sky-700 transition"
            >
              Get started
            </Link>
            <Link
              href="/learner"
              className="px-5 py-2 rounded-md border border-slate-200 hover:bg-slate-50 transition"
            >
              Explore programming languages
            </Link>
          </div>

          <div className="mt-6 text-xs text-slate-500">
            Courses from ₹49/yr • Free community • Mentors
          </div>
        </div>

        <div className="md:w-1/2 flex justify-center">
          <div className="w-64 h-64 rounded-2xl bg-white shadow-lg flex items-center justify-center">
            <div className="text-sky-600 font-bold text-4xl">🚀</div>
          </div>
        </div>
      </div>
    </section>
  );
}
