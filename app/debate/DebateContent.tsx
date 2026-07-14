"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Josefin_Sans } from "next/font/google";
import ChatBubble from "@/components/ChatBubble";
import LoadingDots from "@/components/LoadingDots";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});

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

  return (
    <main
      className={`${josefin.className} h-screen w-screen relative overflow-hidden flex flex-col`}
      style={{
        background:
          "linear-gradient(135deg, #6793AC 0%, #114AB1 50%, #E4580B 100%)",
      }}
    >
      <div className="pointer-events-none absolute -top-32 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      {/* Status bar */}
      <div className="shrink-0 px-4 pt-6 pb-3">
        <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur rounded-3xl shadow-xl shadow-black/20 border border-white/20 px-5 py-3">
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-[#1C1B29] truncate">{topic}</h1>
            <div className="flex gap-3 text-xs text-[#1C1B29]/50 mt-0.5">
              <span>
                You:{" "}
                <span className="font-medium text-emerald-600">
                  {stance === "for" ? "For" : "Against"}
                </span>
              </span>
              <span>
                AI:{" "}
                <span className="font-medium text-purple-600">
                  {stance === "for" ? "Against" : "For"}
                </span>
              </span>
              <span className="capitalize">
                Difficulty:{" "}
                <span
                  className={`font-medium ${
                    difficulty === "ruthless" ? "text-red-500" : "text-amber-600"
                  }`}
                >
                  {difficulty}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <ChatBubble key={i} role={msg.role} content={msg.content} />
          ))}
          {loading && (messages.length === 0 || messages[messages.length - 1].role === "user") && (
            <LoadingDots />
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="shrink-0 px-4 pb-6 pt-3">
        <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur rounded-3xl shadow-xl shadow-black/20 border border-white/20 px-5 py-3">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your argument..."
              disabled={loading || debateFinished}
              className="flex-1 px-4 py-3 rounded-2xl border-2 border-[#1C1B29]/10 text-sm
                         placeholder:text-[#1C1B29]/30 focus:outline-none focus:ring-4
                         focus:ring-[#114AB1]/20 focus:border-[#114AB1]/50 transition-all duration-200
                         text-[#1C1B29] disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading || debateFinished}
              className="px-5 py-3 rounded-2xl bg-[#1C1B29] text-white text-sm font-semibold
                         hover:bg-[#2a2940] transition-all duration-200 active:scale-95
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
