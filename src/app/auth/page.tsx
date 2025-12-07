"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { auth, db } from "@/lib/firebaseClient";

type Role = "creator" | "learner";

type UserSession = {
  email: string;
  role: Role;
};

const USER_STORAGE_KEY = "careerroad_user";
const USERS_COLLECTION = "users";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("learner");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setIsLoading(true);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          return;
        }

        // Sign up with Firebase Auth
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const user = cred.user;

        // Save role in Firestore
        await setDoc(doc(db, USERS_COLLECTION, user.uid), {
          email: user.email,
          role,
        });

        // Sign out so user must explicitly sign in before seeing content
        await signOut(auth);

        setInfo("Account created. Now sign in with your email and password.");
        setMode("signin");
        setPassword("");
        setConfirmPassword("");
        return;
      } else {
        // Sign in
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const user = cred.user;

        // Load role from Firestore
        const snap = await getDoc(doc(db, USERS_COLLECTION, user.uid));
        if (snap.exists()) {
          const data = snap.data() as any;
          setRole((data.role as Role) ?? "learner");
        } else {
          // Default to learner if no profile yet
          await setDoc(doc(db, USERS_COLLECTION, user.uid), {
            email: user.email,
            role: "learner",
          });
          setRole("learner");
        }
      }

      // Only after successful SIGN-IN: bridge into existing app and redirect
      if (typeof window !== "undefined") {
        const session: UserSession = { email, role };
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session));
      }

      router.push(role === "creator" ? "/creator" : "/learner");
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-r from-sky-50 to-white">
        <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
          <Hero />

          <section className="bg-white shadow-md rounded-2xl p-6 border border-slate-100 max-w-xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">
                {mode === "signup" ? "Create your account" : "Sign in"}
              </h2>
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className={`px-3 py-1 rounded-full ${
                    mode === "signup"
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className={`px-3 py-1 rounded-full ${
                    mode === "signin"
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  Sign in
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-2">
              {mode === "signup"
                ? "Sign up once, then use the same email to sign in as a creator or learner."
                : "Use the email and password you signed up with to continue."}
            </p>

            {info && (
              <p className="mb-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2">
                {info}
              </p>
            )}

            {error && (
              <p className="mb-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="At least 6 characters"
                />
              </div>

              {mode === "signup" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="Re-enter your password"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  I am a
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("learner")}
                    className={`flex-1 px-3 py-2 rounded-md text-sm border ${
                      role === "learner"
                        ? "bg-sky-600 text-white border-sky-600"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Learner
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("creator")}
                    className={`flex-1 px-3 py-2 rounded-md text-sm border ${
                      role === "creator"
                        ? "bg-sky-600 text-white border-sky-600"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    Content creator
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  This decides which dashboard you see after signing in.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 rounded-md bg-sky-600 text-white py-2 text-sm font-medium hover:bg-sky-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? mode === "signup"
                    ? "Creating account..."
                    : "Signing in..."
                  : mode === "signup"
                  ? "Sign up"
                  : "Sign in"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
