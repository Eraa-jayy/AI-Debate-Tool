"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Josefin_Sans } from "next/font/google";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});

const SUGGESTED_TOPICS = [
  { label: "Remote work vs office work", emoji: "🏠" },
  { label: "Cats vs dogs as pets", emoji: "🐱" },
  { label: "Social media: net positive or negative?", emoji: "📱" },
  { label: "Should college be free?", emoji: "🎓" },
  { label: "Is AI good for society?", emoji: "🤖" },
];

type Difficulty = "gentle" | "ruthless";
type Stance = "for" | "against";

export default function HomePage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [stance, setStance] = useState<Stance | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("gentle");

  const trimmedTopic = topic.trim();
  const canStart = trimmedTopic.length > 0 && stance !== null;

  const stepsDone = [trimmedTopic.length > 0, stance !== null, true].filter(
    Boolean
  ).length;

  function handleStart() {
    if (!canStart) return;
    const params = new URLSearchParams({
      topic: trimmedTopic,
      stance: stance as string,
      difficulty,
    });
    router.push(`/debate?${params.toString()}`);
  }

  return (
    <main
      className={`${josefin.className} min-h-screen w-screen relative overflow-y-auto flex items-start justify-center px-4 pt-12 pb-10 sm:items-center sm:py-24`}
      style={{
        background:
          "linear-gradient(135deg, #6793AC 0%, #114AB1 50%, #E4580B 100%)",
      }}
    >
      {/* ambient background glow */}
      <div className="pointer-events-none absolute -top-32 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      <div className="w-full max-w-lg space-y-6 relative">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-white/70 uppercase mb-1">
            <span>⚖️</span> Practice arena
          </div>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white drop-shadow-sm">
            Debate Me
          </h1>
          <p className="text-white/80 text-sm sm:text-base font-light">
            Pick a side. Sharpen your argument. Take on an AI opponent.
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2">
          {["Topic", "Stance", "Difficulty"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i < stepsDone
                    ? "w-8 bg-white"
                    : "w-4 bg-white/25"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white/90 backdrop-blur rounded-3xl shadow-xl shadow-black/20 border border-white/20 p-5 sm:p-7 space-y-6">
          {/* Topic input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#1C1B29]/40">
                1 · Topic
              </label>
              <span className="text-[11px] text-[#1C1B29]/30 tabular-nums">
                {trimmedTopic.length}/100
              </span>
            </div>
            <input
              type="text"
              value={topic}
              maxLength={100}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What should we debate?"
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#1C1B29]/10 text-sm sm:text-base
                         placeholder:text-[#1C1B29]/30 focus:outline-none focus:ring-4
                         focus:ring-[#114AB1]/20 focus:border-[#114AB1]/50 transition-all duration-200"
            />
          </div>

          {/* Suggestion chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x snap-mandatory sm:flex-wrap sm:overflow-visible">
            {SUGGESTED_TOPICS.map((t) => (
              <button
                key={t.label}
                onClick={() => setTopic(t.label)}
                className={`shrink-0 snap-start whitespace-nowrap rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium
                            border transition-all duration-200 active:scale-95 ${
                              topic === t.label
                                ? "bg-[#1C1B29] text-white border-[#1C1B29] shadow-md"
                                : "bg-white text-[#1C1B29]/60 border-[#1C1B29]/10 hover:border-[#1C1B29]/30"
                            }`}
              >
                <span className="mr-1">{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>

          {/* Stance selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1C1B29]/40">
              2 · Your stance
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setStance("for")}
                className={`group rounded-2xl px-3 py-4 border-2 transition-all duration-200 active:scale-95 ${
                  stance === "for"
                    ? "bg-emerald-50 border-emerald-400 shadow-md scale-[1.02]"
                    : "bg-white border-[#1C1B29]/10 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="text-xl mb-1">🟢</div>
                <div
                  className={`text-sm font-semibold ${
                    stance === "for" ? "text-emerald-700" : "text-[#1C1B29]/70"
                  }`}
                >
                  Argue FOR
                </div>
              </button>
              <button
                onClick={() => setStance("against")}
                className={`group rounded-2xl px-3 py-4 border-2 transition-all duration-200 active:scale-95 ${
                  stance === "against"
                    ? "bg-rose-50 border-rose-400 shadow-md scale-[1.02]"
                    : "bg-white border-[#1C1B29]/10 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="text-xl mb-1">🔴</div>
                <div
                  className={`text-sm font-semibold ${
                    stance === "against" ? "text-rose-700" : "text-[#1C1B29]/70"
                  }`}
                >
                  Argue AGAINST
                </div>
              </button>
            </div>
          </div>

          {/* Difficulty selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1C1B29]/40">
              3 · Opponent difficulty
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setDifficulty("gentle")}
                className={`flex-1 rounded-2xl px-3 py-3 border-2 transition-all duration-200 active:scale-95 ${
                  difficulty === "gentle"
                    ? "bg-amber-50 border-amber-300 text-amber-700 font-semibold shadow-sm"
                    : "bg-white border-[#1C1B29]/10 text-[#1C1B29]/50 hover:border-[#1C1B29]/25"
                }`}
              >
                🤝 Gentle
              </button>
              <button
                onClick={() => setDifficulty("ruthless")}
                className={`flex-1 rounded-2xl px-3 py-3 border-2 transition-all duration-200 active:scale-95 ${
                  difficulty === "ruthless"
                    ? "bg-red-50 border-red-300 text-red-700 font-semibold shadow-sm"
                    : "bg-white border-[#1C1B29]/10 text-[#1C1B29]/50 hover:border-[#1C1B29]/25"
                }`}
              >
                🔥 Ruthless
              </button>
            </div>
          </div>

          {/* Live summary */}
          <div
            className={`text-center text-xs sm:text-sm text-[#1C1B29]/60 transition-opacity duration-300 ${
              canStart ? "opacity-100" : "opacity-0 h-0 overflow-hidden"
            }`}
          >
            You&apos;ll argue{" "}
              <span className="font-semibold">
                {stance === "for" ? "FOR" : "AGAINST"}
              </span>{" "}
              &ldquo;{trimmedTopic}&rdquo; against a{" "}
            <span className="font-semibold">
              {difficulty === "gentle" ? "Gentle" : "Ruthless"}
            </span>{" "}
            opponent.
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={handleStart}
          disabled={!canStart}
          className={`w-full rounded-2xl py-4 text-base font-semibold tracking-wide transition-all duration-200
                      active:scale-95 ${
                        canStart
                          ? "bg-[#1C1B29] text-white shadow-lg shadow-black/20 hover:bg-[#2a2940] hover:-translate-y-0.5"
                          : "bg-white/30 text-white/40 cursor-not-allowed"
                      }`}
        >
          {canStart ? "Start Debate →" : "Pick a topic and stance to begin"}
        </button>
      </div>
    </main>
  );
}