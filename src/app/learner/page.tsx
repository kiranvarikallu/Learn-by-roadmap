"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { auth, db } from "@/lib/firebaseClient";
import { collection, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

type Role = "creator" | "learner";

type UserSession = {
  email: string;
  role: Role;
};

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

type CourseCategory = "python" | "java" | "sql";

type Course = {
  id: string;
  language: CourseCategory;
  mode: "practical" | "theory";
  title: string;
  description: string;
  link: string;
};

const USER_STORAGE_KEY = "careerroad_user";
const ROADMAPS_COLLECTION = "roadmaps";
const PAID_DOMAINS_STORAGE_KEY = "careerroad_paid_domains";

const COURSES: Course[] = [
  {
    id: "python-practical",
    language: "python",
    mode: "practical",
    title: "Python coding practice",
    description: "Solve hands-on Python problems like you would on GeeksforGeeks.",
    link: "https://www.geeksforgeeks.org/python-programming-examples/",
  },
  {
    id: "python-theory",
    language: "python",
    mode: "theory",
    title: "Python basics video playlist",
    description: "Concepts, syntax, and common patterns explained with videos.",
    link: "https://www.youtube.com/results?search_query=python+for+beginners",
  },
  {
    id: "java-practical",
    language: "java",
    mode: "practical",
    title: "Java DSA practice",
    description: "Practice core Java + DSA questions interactively.",
    link: "https://www.geeksforgeeks.org/java-programming-examples/",
  },
  {
    id: "java-theory",
    language: "java",
    mode: "theory",
    title: "Object-oriented Java video course",
    description: "OOP, collections, and JVM basics in video form.",
    link: "https://www.youtube.com/results?search_query=java+full+course",
  },
  {
    id: "sql-practical",
    language: "sql",
    mode: "practical",
    title: "SQL query practice",
    description: "Write and run queries on sample databases.",
    link: "https://www.geeksforgeeks.org/sql-practice-problems/",
  },
  {
    id: "sql-theory",
    language: "sql",
    mode: "theory",
    title: "SQL theory and normalization",
    description: "Videos explaining joins, indexes, and database design.",
    link: "https://www.youtube.com/results?search_query=sql+for+beginners",
  },
];

function loadUser(): UserSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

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

export default function LearnerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [paidDomains, setPaidDomains] = useState<string[]>([]);
  const [activeDomain, setActiveDomain] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [activeLanguage, setActiveLanguage] =
    useState<CourseCategory>("python");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(USER_STORAGE_KEY);
        }
        router.replace("/auth");
        return;
      }

      const currentUser = loadUser();
      if (!currentUser || currentUser.role !== "learner") {
        router.replace("/auth");
        return;
      }

      setUser(currentUser);

      loadRoadmaps().then((loaded) => {
        setRoadmaps(loaded);
        if (!activeDomain) {
          const domains = Array.from(
            new Set(loaded.map((r) => r.domain).filter(Boolean))
          );
          if (domains.length > 0) {
            setActiveDomain(domains[0]);
          }
        }
      });

      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem(PAID_DOMAINS_STORAGE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as string[];
            setPaidDomains(parsed);
          } catch {
            // ignore parse errors
          }
        }
      }

      setIsReady(true);
    });

    return () => unsubscribe();
  }, [router]);

  const handleDemoPaymentForDomain = () => {
    if (typeof window === "undefined") return;
    if (!activeDomain) return;

    if (paidDomains.includes(activeDomain)) return;

    const updated = [...paidDomains, activeDomain];
    setPaidDomains(updated);
    window.localStorage.setItem(
      PAID_DOMAINS_STORAGE_KEY,
      JSON.stringify(updated)
    );
  };

  if (!isReady) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center">
          <p className="text-slate-600 text-sm">Checking access…</p>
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
              <h1 className="text-2xl font-bold text-slate-900">
                Your learning journey
              </h1>
              <p className="text-sm text-slate-600">
                Unlock all creator content in a single domain for just{" "}
                <span className="font-semibold">₹49</span> and follow your
                roadmap step by step.
              </p>
              {user && (
                <p className="text-xs text-slate-500">
                  Signed in as <span className="font-medium">{user.email}</span>
                </p>
              )}
            </div>
          </header>

          <section className="grid md:grid-cols-[2fr,3fr] gap-6 items-start">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Choose a domain
              </h2>
              <p className="text-xs text-slate-500">
                Select one programming domain you want to unlock. Each domain
                costs ₹49 in this demo.
              </p>

              {roadmaps.length === 0 ? (
                <p className="text-sm text-slate-500 mt-2">
                  Creators haven&apos;t uploaded any roadmaps yet. Check back
                  later.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {Array.from(
                      new Set(
                        roadmaps
                          .map((r) => r.domain)
                          .filter((d) => d && d.trim() !== "")
                      )
                    ).map((domain) => (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => setActiveDomain(domain)}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                          activeDomain === domain
                            ? "bg-sky-600 text-white border-sky-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {domain}
                      </button>
                    ))}
                  </div>

                  {activeDomain && (
                    <div className="mt-4 border-t border-slate-100 pt-4 space-y-2">
                      <p className="text-xs font-medium text-slate-700">
                        Selected domain: <span className="font-semibold">{activeDomain}</span>
                      </p>

                      {paidDomains.includes(activeDomain) ? (
                        <p className="text-xs text-emerald-600 font-medium">
                          You already have access to this domain. Scroll right to
                          see its roadmaps.
                        </p>
                      ) : (
                        <>
                          <p className="text-xs text-slate-600">
                            One-time access fee of <span className="font-semibold">₹49</span>
                            {" "}
                            unlocks all roadmaps and videos in this domain (demo only).
                          </p>
                          <button
                            type="button"
                            onClick={handleDemoPaymentForDomain}
                            className="w-full rounded-md bg-sky-600 text-white py-2 text-xs font-medium hover:bg-sky-700 transition-colors mt-1"
                          >
                            Access {activeDomain} for ₹49 (demo)
                          </button>
                          <p className="text-[11px] text-slate-500">
                            Demo only — this button just marks this domain as paid
                            in the browser. No real payment is processed here.
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Roadmaps from creators
              </h2>

              {!activeDomain ? (
                <p className="text-sm text-slate-500">
                  Select a domain on the left to view its roadmaps.
                </p>
              ) : (
                (() => {
                  const domainRoadmaps = roadmaps.filter(
                    (roadmap) => roadmap.domain === activeDomain
                  );

                  if (domainRoadmaps.length === 0) {
                    return (
                      <p className="text-sm text-slate-500">
                        No roadmaps yet for this domain.
                      </p>
                    );
                  }

                  const hasAccessToDomain = paidDomains.includes(activeDomain);

                  return (
                    <>
                      {!hasAccessToDomain && (
                        <p className="text-sm text-slate-500">
                          Pay ₹49 to unlock this domain and view full roadmap
                          details.
                        </p>
                      )}
                      <div className="space-y-3 mt-2">
                        {domainRoadmaps.map((roadmap) => {
                          const domainPaid = paidDomains.includes(roadmap.domain);
                          return (
                            <article
                              key={roadmap.id}
                              className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <h3 className="font-semibold text-slate-900">
                                    {roadmap.title}
                                  </h3>
                                  <p className="text-xs uppercase tracking-wide text-sky-600 mt-1">
                                    {roadmap.domain}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  {roadmap.steps?.length ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700 border border-sky-100">
                                      <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                                      {roadmap.steps.length} step{roadmap.steps.length > 1 ? "s" : ""}
                                    </span>
                                  ) : null}
                                  {roadmap.videoUrl && domainPaid && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-100">
                                      ● Video included
                                    </span>
                                  )}
                                </div>
                              </div>
                              {roadmap.description && (
                                <p className="mt-2 text-sm text-slate-600">
                                  {roadmap.description}
                                </p>
                              )}

                              {roadmap.steps &&
                                roadmap.steps.length > 0 &&
                                domainPaid && (
                                  <div className="mt-4">
                                    <p className="text-xs font-semibold text-slate-500 mb-2">
                                      Roadmap graph
                                    </p>
                                    <div className="overflow-x-auto pb-2">
                                      <div className="flex items-center gap-6 min-w-max">
                                        {roadmap.steps.map((step, index) => {
                                          const hasVideo =
                                            !!step.videoUrl && step.videoUrl.trim() !== "";
                                          return (
                                            <button
                                              key={step.id}
                                              type="button"
                                              disabled={!hasVideo}
                                              onClick={() => {
                                                if (!hasVideo) return;
                                                if (typeof window !== "undefined") {
                                                  window.open(
                                                    step.videoUrl!,
                                                    "_blank",
                                                    "noopener,noreferrer",
                                                  );
                                                }
                                              }}
                                              className={`flex flex-col items-center rounded-md px-2 py-1 transition ${
                                                hasVideo
                                                  ? "hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                                  : "cursor-not-allowed opacity-50"
                                              }`}
                                            >
                                              <div className="flex items-center">
                                                {index > 0 && (
                                                  <div className="w-10 h-px bg-sky-200" />
                                                )}
                                                <div className="h-7 w-7 rounded-full border-2 border-sky-600 bg-white flex items-center justify-center text-[10px] font-semibold text-sky-700 shadow-sm">
                                                  {index + 1}
                                                </div>
                                              </div>
                                              <div className="mt-2 w-28 text-center">
                                                <p className="text-[11px] font-medium text-slate-800 truncate">
                                                  {step.title}
                                                </p>
                                                {step.details && (
                                                  <p className="text-[10px] text-slate-500 mt-0.5">
                                                    {step.details}
                                                  </p>
                                                )}
                                              </div>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                )}

                              {roadmap.videoUrl && domainPaid && (
                                <div className="mt-3">
                                  <a
                                    href={roadmap.videoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700 underline"
                                  >
                                    Watch video
                                    <span aria-hidden>↗</span>
                                  </a>
                                </div>
                              )}

                              {!domainPaid && (
                                <p className="mt-3 text-[11px] text-slate-500">
                                  Roadmap details and videos are locked for this
                                  domain. Use the button on the left to pay ₹49
                                  (demo) and unlock.
                                </p>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </>
                  );
                })()
              )}
            </section>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Practice + theory courses
                </h2>
                <p className="text-xs text-slate-500">
                  Switch between Python, Java and SQL. Practical links feel like
                  coding sites; theory links are video playlists.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1 text-xs font-medium">
              {(["python", "java", "sql"] as CourseCategory[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveLanguage(lang)}
                  className={`px-3 py-1 rounded-full capitalize transition-colors ${
                    activeLanguage === lang
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {COURSES.filter(
                (course) => course.language === activeLanguage
              ).map((course) => (
                <article
                  key={course.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-slate-900 text-sm">
                      {course.title}
                    </h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide ${
                        course.mode === "practical"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-sky-100 text-sky-700"
                      }`}
                    >
                      {course.mode === "practical"
                        ? "Practical"
                        : "Theory video"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-3">
                    {course.description}
                  </p>
                  <a
                    href={course.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700 underline"
                  >
                    Open course
                    <span aria-hidden>↗</span>
                  </a>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
