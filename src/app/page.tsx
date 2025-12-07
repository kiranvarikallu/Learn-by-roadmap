"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-r from-sky-50 to-white">
        <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
          <Hero />
        </div>
      </main>
    </>
  );
}
