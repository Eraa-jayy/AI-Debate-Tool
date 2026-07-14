"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <main className="bg-app h-screen w-full relative overflow-hidden flex items-center justify-center px-4 py-6">
      {/* ambient background accents */}
      <div className="pointer-events-none absolute -top-40 -left-32 h-[500px] w-[500px] rounded-full bg-primary-light/8 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-accent/6 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-highlight/4 blur-[150px]" />

      {/* main container */}
      <div className="w-full max-w-5xl relative flex flex-col lg:flex-row items-center lg:items-stretch gap-8 lg:gap-12">

        {/* LEFT — branding panel */}
        <div className="flex-1 flex flex-col justify-center text-center lg:text-left space-y-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-primary-light/60 uppercase lg:justify-start justify-center">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
            Practice Arena
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-tight">
            Debate
            <br className="hidden sm:block" />
            <span className="text-primary-light">Me</span>
          </h1>
          <p className="text-white/60 text-base sm:text-lg font-light max-w-md mx-auto lg:mx-0 leading-relaxed">
            Pick a side. Sharpen your argument.
            <br />
            Take on an AI opponent.
          </p>

          {/* feature pills */}
          <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start pt-1">
            {["Real-time streaming", "Adaptive difficulty", "6-round bouts"].map((f) => (
              <span
                key={f}
                className="px-4 py-2 rounded-full text-xs font-medium bg-white/5 text-white/50 border border-white/8"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* RIGHT — form card */}
        <div className="flex-1 w-full max-w-md">
          <div className="card-glass p-6 sm:p-7 space-y-5 max-h-[calc(100vh-3rem)] overflow-y-auto">

            {/* Topic */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="label-field">
                  1 · Topic
                </label>
                <span className="text-[11px] text-primary/25 tabular-nums">
                  {trimmedTopic.length}/100
                </span>
              </div>
              <input
                type="text"
                value={topic}
                maxLength={100}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="What should we debate?"
                className="input-field"
              />
            </div>

            {/* Suggestion chips */}
            <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 -mx-1 px-1 snap-x snap-mandatory">
              {SUGGESTED_TOPICS.map((t) => (
                <button
                  key={t.label}
                  onClick={() => setTopic(t.label)}
                  className={`shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 text-xs sm:text-sm font-medium
                              border transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-light/20 ${
                                topic === t.label
                                  ? "bg-primary text-white border-primary shadow-md"
                                  : "bg-white text-primary/60 border-primary/10 hover:border-primary/25 hover:text-primary/80"
                              }`}
                >
                  <span className="mr-1">{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Stance */}
            <div className="space-y-2">
              <label className="label-field">
                2 · Your stance
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setStance("for")}
                  className={`flex-1 rounded-2xl px-3 py-3.5 border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-light/20 flex items-center justify-center gap-2 ${
                    stance === "for"
                      ? "bg-primary-light/15 border-primary-light shadow-md scale-[1.02]"
                      : "bg-white border-primary/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">🟢</span>
                  <span
                    className={`text-sm font-semibold ${
                      stance === "for" ? "text-primary" : "text-primary/70"
                    }`}
                  >
                    Argue FOR
                  </span>
                </button>
                <button
                  onClick={() => setStance("against")}
                  className={`flex-1 rounded-2xl px-3 py-3.5 border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-light/20 flex items-center justify-center gap-2 ${
                    stance === "against"
                      ? "bg-accent/10 border-accent shadow-md scale-[1.02]"
                      : "bg-white border-primary/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <span className="text-lg">🔴</span>
                  <span
                    className={`text-sm font-semibold ${
                      stance === "against" ? "text-accent" : "text-primary/70"
                    }`}
                  >
                    Argue AGAINST
                  </span>
                </button>
              </div>
            </div>

            {/* Difficulty */}
            <div className="space-y-2">
              <label className="label-field">
                3 · Opponent difficulty
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setDifficulty("gentle")}
                  className={`flex-1 rounded-2xl px-3 py-3.5 border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-light/20 ${
                    difficulty === "gentle"
                      ? "bg-highlight/15 border-highlight text-primary font-semibold shadow-sm"
                      : "bg-white border-primary/10 text-primary/50 hover:border-primary/25"
                  }`}
                >
                  🤝 Gentle
                </button>
                <button
                  onClick={() => setDifficulty("ruthless")}
                  className={`flex-1 rounded-2xl px-3 py-3.5 border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-light/20 ${
                    difficulty === "ruthless"
                      ? "bg-accent/10 border-accent text-accent font-semibold shadow-sm"
                      : "bg-white border-primary/10 text-primary/50 hover:border-primary/25"
                  }`}
                >
                  🔥 Ruthless
                </button>
              </div>
            </div>

            {/* Live summary */}
            <div
              className={`text-center text-xs sm:text-sm text-primary/50 transition-all duration-300 ${
                canStart ? "opacity-100" : "opacity-0 h-0 overflow-hidden"
              }`}
            >
              You&apos;ll argue{" "}
              <span className="font-semibold text-primary">
                {stance === "for" ? "FOR" : "AGAINST"}
              </span>{" "}
              &ldquo;{trimmedTopic}&rdquo; against a{" "}
              <span className="font-semibold text-primary">
                {difficulty === "gentle" ? "Gentle" : "Ruthless"}
              </span>{" "}
              opponent.
            </div>

            {/* Start button */}
            <button
              onClick={handleStart}
              disabled={!canStart}
              className={`w-full rounded-2xl py-3.5 text-base font-semibold tracking-wide transition-all duration-200
                          active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 ${
                            canStart
                              ? "btn-primary"
                              : "bg-primary/15 text-white/30 cursor-not-allowed rounded-2xl"
                          }`}
            >
              {canStart ? "Start Debate →" : "Pick a topic and stance to begin"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
