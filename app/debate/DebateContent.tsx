"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import ChatBubble from "@/components/ChatBubble";
import LoadingDots from "@/components/LoadingDots";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const MAX_ROUNDS = 6;

export default function DebateContent() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic") || "Unknown topic";
  const stance = (searchParams.get("stance") as "for" | "against") || "for";
  const difficulty = searchParams.get("difficulty") || "gentle";

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [initialized, setInitialized] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  useEffect(() => {
    if (!loading) {
      inputRef.current?.focus();
    }
  }, [loading]);

  useEffect(() => {
    if (initialized) return;
    setInitialized(true);

    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic,
            userStance: stance,
            difficulty,
            conversationHistory: [],
            opening: true,
          }),
        });

        if (!res.ok) throw new Error("Failed to start debate");

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let assistantMessage = "";

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            assistantMessage += decoder.decode(value, { stream: true });
            setMessages([{ role: "assistant", content: assistantMessage }]);
          }
        }
      } catch {
        setMessages([
          {
            role: "assistant",
            content:
              "I seem to be having trouble connecting. Please refresh and try again.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    })();
  }, [initialized, topic, stance, difficulty]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          userStance: stance,
          difficulty,
          conversationHistory: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error("Failed to get response");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          assistantMessage += decoder.decode(value, { stream: true });
          setMessages([
            ...updatedMessages,
            { role: "assistant", content: assistantMessage },
          ]);
        }
      }
    } catch {
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Something went wrong. Try sending your message again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const exchangeCount = messages.filter((m) => m.role === "user").length;
  const debateFinished = exchangeCount >= MAX_ROUNDS;
  const progress = Math.min((exchangeCount / MAX_ROUNDS) * 100, 100);

  return (
    <main className="bg-app h-screen w-screen relative overflow-hidden flex flex-col">
      {/* ambient background accents */}
      <div className="pointer-events-none absolute -top-40 -left-32 h-[500px] w-[500px] rounded-full bg-primary-light/8 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-accent/6 blur-[120px]" />

      {/* Top bar */}
      <div className="shrink-0 px-4 pt-3 pb-2">
        <div className="max-w-5xl mx-auto card-glass px-5 py-3.5">
          <div className="flex items-center justify-between gap-4">
            {/* Left: topic + meta */}
            <div className="min-w-0 flex-1">
              <h1 className="text-sm font-bold text-primary truncate">{topic}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-primary/45 mt-0.5">
                <span>
                  You:{" "}
                  <span className="font-medium text-primary-light">
                    {stance === "for" ? "For" : "Against"}
                  </span>
                </span>
                <span>
                  AI:{" "}
                  <span className="font-medium text-accent">
                    {stance === "for" ? "Against" : "For"}
                  </span>
                </span>
                <span className="capitalize">
                  Difficulty:{" "}
                  <span
                    className={`font-medium ${
                      difficulty === "ruthless" ? "text-accent" : "text-highlight-dark"
                    }`}
                  >
                    {difficulty}
                  </span>
                </span>
              </div>
            </div>

            {/* Center: progress bar */}
            <div className="hidden sm:flex flex-col items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-medium text-primary/35 uppercase tracking-wider">
                Round {Math.min(exchangeCount + 1, MAX_ROUNDS)} / {MAX_ROUNDS}
              </span>
              <div className="w-28 h-1.5 rounded-full bg-primary/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-light transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Right: back link */}
            <a
              href="/"
              className="shrink-0 text-xs font-medium text-primary/35 hover:text-primary/60 transition-colors px-3 py-1.5 rounded-xl hover:bg-white/5"
            >
              ← New debate
            </a>
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto hide-scrollbar px-4 py-2"
      >
        <div className="max-w-5xl mx-auto flex gap-6">
          {/* Left: messages */}
          <div className="flex-1 space-y-4">
            {messages.map((msg, i) => (
              <ChatBubble key={i} role={msg.role} content={msg.content} />
            ))}
            {loading && (messages.length === 0 || messages[messages.length - 1].role === "user") && (
              <LoadingDots />
            )}
          </div>

          {/* Right: debate summary sidebar (hidden on mobile) */}
          <div className="hidden lg:flex flex-col w-64 shrink-0">
            <div className="card-glass p-5 space-y-4 sticky top-0">
              <h3 className="label-field">
                Debate Info
              </h3>

              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-[11px] text-primary/25 uppercase font-medium">Topic</div>
                  <div className="text-primary font-medium text-xs mt-0.5 leading-snug">{topic}</div>
                </div>
                <div className="flex gap-4">
                  <div>
                    <div className="text-[11px] text-primary/25 uppercase font-medium">You</div>
                    <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-light/15 text-primary border border-primary-light/20">
                      {stance === "for" ? "For" : "Against"}
                    </span>
                  </div>
                  <div>
                    <div className="text-[11px] text-primary/25 uppercase font-medium">AI</div>
                    <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20">
                      {stance === "for" ? "Against" : "For"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-primary/25 uppercase font-medium">Difficulty</div>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      difficulty === "ruthless"
                        ? "bg-accent/10 text-accent border border-accent/20"
                        : "bg-highlight/15 text-primary border border-highlight/30"
                    }`}
                  >
                    {difficulty === "ruthless" ? "🔥 Ruthless" : "🤝 Gentle"}
                  </span>
                </div>
              </div>

              <div className="border-t border-primary/5 pt-3">
                <div className="text-[11px] text-primary/25 uppercase font-medium mb-1.5">Rounds</div>
                <div className="flex gap-1">
                  {Array.from({ length: MAX_ROUNDS }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                        i < exchangeCount
                          ? "bg-primary-light"
                          : i === exchangeCount
                          ? "bg-primary-light/40"
                          : "bg-primary/10"
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[11px] text-primary/25 mt-1">
                  {exchangeCount} / {MAX_ROUNDS} completed
                </div>
              </div>

              {debateFinished && (
                <div className="bg-primary-light/10 rounded-xl p-3 text-center">
                  <p className="text-xs font-semibold text-primary-light">Debate complete!</p>
                  <p className="text-[11px] text-primary/35 mt-0.5">
                    Check the results above.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Input area */}
      <div className="shrink-0 px-4 pb-3 pt-2">
        <div className="max-w-5xl mx-auto card-glass px-5 py-3">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={debateFinished ? "Debate is over — start a new one!" : "Type your argument..."}
              disabled={loading || debateFinished}
              className="input-field disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading || debateFinished}
              className="btn-primary px-5 py-3 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
