"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebaseClient";
import { collection, getDocs } from "firebase/firestore";

const ROADMAPS_COLLECTION = "roadmaps";
const PAID_COURSES_STORAGE_KEY = "careerroad_paid_courses";

type RoadmapStep = {
  id: string;
  title: string;
  details: string;
  videoUrl?: string;
};

type Roadmap = {
  id: string;
  domain: string;
  title: string;
  description: string;
  videoUrl: string;
  steps: RoadmapStep[];
};

async function loadRoadmaps(): Promise<Roadmap[]> {
  const colRef = collection(db, ROADMAPS_COLLECTION);
  const snapshot = await getDocs(colRef);

  const items: Roadmap[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data() as any;
    items.push({
      id: doc.id,
      domain: data.domain ?? "",
      title: data.title ?? "",
      description: data.description ?? "",
      videoUrl: data.videoUrl ?? "",
      steps:
        (data.steps as any[] | undefined)?.map((step: any, index: number) => ({
          id: step.id ?? String(index + 1),
          title: step.title ?? "",
          details: step.details ?? "",
          videoUrl: step.videoUrl ?? "",
        })) ?? [],
    });
  });

  return items;
}

export default function CoursesPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [paidCourses, setPaidCourses] = useState<string[]>([]);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    loadRoadmaps().then((loaded) => {
      setRoadmaps(loaded);
      setIsReady(true);
    });

    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(PAID_COURSES_STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as string[];
          setPaidCourses(parsed);
        } catch {
          // ignore parse errors
        }
      }
    }
  }, []);

  const handleDemoPaymentForCourse = (courseId: string) => {
    if (typeof window === "undefined") return;
    if (paidCourses.includes(courseId)) return;

    const updated = [...paidCourses, courseId];
    setPaidCourses(updated);
    window.localStorage.setItem(PAID_COURSES_STORAGE_KEY, JSON.stringify(updated));
  };

  if (!isReady) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center bg-slate-50">
          <p className="text-slate-600 text-sm">Loading courses…</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
          <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
              <p className="text-sm text-slate-600">
                Browse all creator roadmaps as courses. Unlock any single course for
                <span className="font-semibold"> ₹49</span> and get its full roadmap.
              </p>
            </div>
          </header>

          {roadmaps.length === 0 ? (
            <p className="text-sm text-slate-500">
              No courses available yet. Creators have not published any roadmaps.
            </p>
          ) : (
            <section className="grid md:grid-cols-2 gap-5">
              {roadmaps.map((course) => {
                const isPaid = paidCourses.includes(course.id);
                const isActive = activeCourseId === course.id;
                return (
                  <article
                    key={course.id}
                    className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                          {course.title}
                        </h2>
                        {course.domain && (
                          <p className="text-xs uppercase tracking-wide text-sky-600 mt-1">
                            {course.domain}
                          </p>
                        )}
                      </div>
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-100">
                          ● Access granted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 border border-sky-100">
                          ₹49 per course
                        </span>
                      )}
                    </div>

                    {course.description && (
                      <p className="text-sm text-slate-600">{course.description}</p>
                    )}

                    <div className="flex flex-col gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => handleDemoPaymentForCourse(course.id)}
                        disabled={isPaid}
                        className={`w-full rounded-md py-2 text-sm font-medium transition-colors ${
                          isPaid
                            ? "bg-emerald-600/80 text-white cursor-default"
                            : "bg-sky-600 text-white hover:bg-sky-700"
                        }`}
                      >
                        {isPaid ? "You have access to this course" : "Access this course for ₹49 (demo)"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveCourseId((prev) => (prev === course.id ? null : course.id))
                        }
                        className="w-full rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-700 py-1.5 hover:bg-slate-100"
                      >
                        {isActive ? "Hide roadmap" : "View roadmap details"}
                      </button>
                    </div>

                    {isActive && (
                      <div className="mt-2 border-t border-slate-100 pt-3 space-y-2">
                        {course.steps && course.steps.length > 0 ? (
                          <>
                            <p className="text-xs font-semibold text-slate-600">
                              Roadmap steps
                            </p>
                            <ol className="space-y-1 text-xs text-slate-700 list-decimal list-inside">
                              {course.steps.map((step, index) => (
                                <li key={step.id ?? index}>
                                  <span className="font-medium">{step.title || `Step ${index + 1}`}:</span>{" "}
                                  {step.details}
                                </li>
                              ))}
                            </ol>
                          </>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Creator has not added a detailed roadmap for this course yet.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          )}

          <p className="text-[11px] text-slate-500">
            Note: Payment is demo only. Clicking the ₹49 button just unlocks the course
            in your browser using local storage; no real money is charged.
          </p>
        </div>
      </main>
    </>
  );
}
