"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { auth, db } from "@/lib/firebaseClient";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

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

const USER_STORAGE_KEY = "careerroad_user";
const ROADMAPS_COLLECTION = "roadmaps";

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

async function loadRoadmapsForUser(user: UserSession): Promise<Roadmap[]> {
  const colRef = collection(db, ROADMAPS_COLLECTION);
  const q = query(
    colRef,
    where("creatorEmail", "==", user.email),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(q);
  const items: Roadmap[] = [];

  snapshot.forEach((doc) => {
    const data = doc.data() as any;
    items.push({
      id: doc.id,
      domain: data.domain ?? "",
      title: data.title ?? "",
      description: data.description ?? "",
      videoUrl: data.videoUrl ?? "",
      steps: (data.steps as RoadmapStep[] | undefined) ?? [],
    });
  });

  return items;
}

export default function CreatorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [domain, setDomain] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [steps, setSteps] = useState<RoadmapStep[]>([
    { id: "1", title: "Step 1", details: "", videoUrl: "" },
  ]);
  const [videoFileName, setVideoFileName] = useState("");
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [editingRoadmapId, setEditingRoadmapId] = useState<string | null>(
    null,
  );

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
      if (!currentUser || currentUser.role !== "creator") {
        router.replace("/auth");
        return;
      }

      setUser(currentUser);

      loadRoadmapsForUser(currentUser)
        .then(setRoadmaps)
        .finally(() => setIsReady(true));
    });

    return () => unsubscribe();
  }, [router]);

  const handleVideoFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    const previewUrl = URL.createObjectURL(file);
    setVideoPreview(previewUrl);
    setVideoFileName(file.name);
  };

  const resetForm = () => {
    setDomain("");
    setTitle("");
    setDescription("");
    setVideoUrl("");
    setSteps([{ id: "1", title: "Step 1", details: "", videoUrl: "" }]);
    setVideoFileName("");
    setEditingRoadmapId(null);

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
      setVideoPreview(null);
    }
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!domain || !title || !user) return;

    const cleanedSteps = steps.filter(
      (step) => step.title.trim() !== "" || step.details.trim() !== ""
    );

    if (editingRoadmapId) {
      // Update existing roadmap
      const ref = doc(db, ROADMAPS_COLLECTION, editingRoadmapId);
      await updateDoc(ref, {
        domain,
        title,
        description,
        videoUrl,
        steps: cleanedSteps,
        updatedAt: new Date(),
      });

      setRoadmaps((prev) =>
        prev.map((r) =>
          r.id === editingRoadmapId
            ? { ...r, domain, title, description, videoUrl, steps: cleanedSteps }
            : r,
        ),
      );
    } else {
      // Create new roadmap
      const docRef = await addDoc(collection(db, ROADMAPS_COLLECTION), {
        creatorEmail: user.email,
        domain,
        title,
        description,
        videoUrl,
        steps: cleanedSteps,
        createdAt: new Date(),
      });

      const newRoadmap: Roadmap = {
        id: docRef.id,
        domain,
        title,
        description,
        videoUrl,
        steps: cleanedSteps,
      };

      setRoadmaps((prev) => [newRoadmap, ...prev]);
    }

    resetForm();
  };

  const handleEditRoadmap = (roadmap: Roadmap) => {
    setEditingRoadmapId(roadmap.id);
    setDomain(roadmap.domain);
    setTitle(roadmap.title);
    setDescription(roadmap.description);
    setVideoUrl(roadmap.videoUrl);
    setSteps(
      roadmap.steps && roadmap.steps.length > 0
        ? roadmap.steps
        : [{ id: "1", title: "Step 1", details: "", videoUrl: "" }],
    );
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleDeleteRoadmap = async (id: string) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm("Delete this roadmap? This cannot be undone.");
      if (!ok) return;
    }

    await deleteDoc(doc(db, ROADMAPS_COLLECTION, id));
    setRoadmaps((prev) => prev.filter((r) => r.id !== id));

    if (editingRoadmapId === id) {
      resetForm();
    }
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
                Creator dashboard
              </h1>
              <p className="text-sm text-slate-600">
                Upload domain roadmaps and videos. Learners can only view, not
                upload.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {roadmaps.length === 0
                  ? "No roadmaps yet — create your first one."
                  : `${roadmaps.length} roadmap${roadmaps.length > 1 ? "s" : ""} published`}
              </span>
            </div>
            {user && (
              <p className="text-xs text-slate-500">
                Signed in as <span className="font-medium">{user.email}</span>
              </p>
            )}
          </header>

          <section className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreate}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {editingRoadmapId ? "Edit roadmap" : "Create a new roadmap"}
              </h2>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">
                  Domain
                </label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. Fullstack web, Data science"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">
                  Roadmap title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Beginner React roadmap"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">
                  Short description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Key skills, duration, who this is for"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">
                  Roadmap steps
                </label>
                <p className="text-[11px] text-slate-500 mb-2">
                  Add clear steps for learners. These will be shown as a visual
                  timeline (Step 1, Step 2, ...). Each step can also have its own
                  video link.
                </p>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {steps.map((step, index) => (
                    <div
                      key={step.id}
                      className="flex gap-2 items-start rounded-md border border-slate-200 bg-slate-50 px-3 py-2"
                    >
                      <div className="mt-1 h-6 w-6 rounded-full bg-sky-600 text-white text-xs flex items-center justify-center font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1 space-y-1">
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => {
                            const next = [...steps];
                            next[index] = {
                              ...next[index],
                              title: e.target.value,
                            };
                            setSteps(next);
                          }}
                          placeholder={`Step ${index + 1} title (e.g. Learn HTML basics)`}
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                        <textarea
                          value={step.details}
                          onChange={(e) => {
                            const next = [...steps];
                            next[index] = {
                              ...next[index],
                              details: e.target.value,
                            };
                            setSteps(next);
                          }}
                          rows={2}
                          placeholder="Short details for this step"
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 resize-none"
                        />
                        <input
                          type="url"
                          value={step.videoUrl ?? ""}
                          onChange={(e) => {
                            const next = [...steps];
                            next[index] = {
                              ...next[index],
                              videoUrl: e.target.value,
                            };
                            setSteps(next);
                          }}
                          placeholder="Optional: video URL for this step (YouTube or direct link)"
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                        <p className="text-[10px] text-slate-500">
                          Learners will be able to click this step to open its video.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSteps((prev) => [
                      ...prev,
                      {
                        id: `${prev.length + 1}`,
                        title: `Step ${prev.length + 1}`,
                        details: "",
                      },
                    ])
                  }
                  className="mt-2 inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
                >
                  + Add step
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">
                  Video URL
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="Paste a YouTube link or direct video URL"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />

                <div className="my-2 flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-px w-6 bg-slate-200" />
                  <span>or</span>
                  <span className="h-px w-6 bg-slate-200" />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="video-upload"
                    className="inline-flex items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Upload video file (preview only)
                  </label>
                  <input
                    id="video-upload"
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileChange}
                    className="hidden"
                  />
                  {videoFileName && (
                    <p className="text-[11px] text-slate-500">
                      Selected: <span className="font-medium">{videoFileName}</span>
                    </p>
                  )}
                  {videoPreview && (
                    <video
                      controls
                      src={videoPreview}
                      className="mt-1 w-full max-h-40 rounded-md border border-slate-200 bg-black"
                    />
                  )}
                </div>

                <p className="mt-2 text-[11px] text-slate-500">
                  Upload is for local preview only. To share with learners, paste
                  a public video link above. Learners can&apos;t upload anything.
                </p>
              </div>

              <button
                type="submit"
                className="w-full rounded-md bg-sky-600 text-white py-2 text-sm font-medium"
              >
                {editingRoadmapId ? "Update roadmap" : "Save roadmap"}
              </button>
            </form>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Your roadmaps
              </h2>
              {roadmaps.length === 0 ? (
                <p className="text-sm text-slate-500">
                  You haven&apos;t created any roadmaps yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {roadmaps.map((roadmap) => (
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
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditRoadmap(roadmap)}
                              className="text-[11px] text-sky-600 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRoadmap(roadmap.id)}
                              className="text-[11px] text-rose-600 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                          {roadmap.steps?.length ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700 border border-sky-100">
                              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                              {roadmap.steps.length} step{roadmap.steps.length > 1 ? "s" : ""}
                            </span>
                          ) : null}
                          {roadmap.videoUrl && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-100">
                              ● Video attached
                            </span>
                          )}
                        </div>
                      </div>
                      {roadmap.description && (
                        <p className="mt-2 text-sm text-slate-600">
                          {roadmap.description}
                        </p>
                      )}

                      {roadmap.steps && roadmap.steps.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-semibold text-slate-500 mb-2">
                            Roadmap graph
                          </p>
                          <div className="overflow-x-auto pb-2">
                            <div className="flex items-center gap-6 min-w-max">
                              {roadmap.steps.map((step, index) => (
                                <div key={step.id} className="flex flex-col items-center">
                                  <div className="flex items-center">
                                    {index > 0 && (
                                      <div className="w-10 h-px bg-sky-200" />
                                    )}
                                    <div className="h-7 w-7 rounded-full border-2 border-sky-500 bg-white flex items-center justify-center text-[10px] font-semibold text-sky-700 shadow-sm">
                                      {index + 1}
                                    </div>
                                  </div>
                                  <div className="mt-2 w-28 text-center">
                                    <p className="text-[11px] font-medium text-slate-800 truncate">
                                      {step.title}
                                    </p>
                                    {step.details && (
                                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-3">
                                        {step.details}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {roadmap.videoUrl && (
                        <a
                          href={roadmap.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700 underline"
                        >
                          View video
                          <span aria-hidden>↗</span>
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </section>
        </div>
      </main>
    </>
  );
}
