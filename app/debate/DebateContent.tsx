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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Refocus input after AI finishes responding
  useEffect(() => {
    if (!loading) {
      inputRef.current?.focus();
    }
  }, [loading]);

  // Generate opening argument on mount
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
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="shrink-0 border-b border-gray-100 bg-white px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-gray-900 truncate">{topic}</h1>
            <div className="flex gap-3 text-xs text-gray-400 mt-0.5">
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
          <a
            href="/"
            className="text-xs text-gray-400 hover:text-gray-600 transition ml-4 shrink-0"
          >
            New debate
          </a>
        </div>
      </header>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <ChatBubble key={i} role={msg.role} content={msg.content} />
          ))}
          {loading && (messages.length === 0 || messages[messages.length - 1].role === "user") && (
            <LoadingDots />
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="shrink-0 border-t border-gray-100 bg-white px-4 py-3">
        <div className="max-w-2xl mx-auto space-y-2">

          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your argument..."
              disabled={loading || debateFinished}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm
                         placeholder:text-gray-400 focus:outline-none focus:ring-2
                         focus:ring-ai focus:border-transparent transition disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading || debateFinished}
              className="px-5 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold
                         hover:bg-gray-800 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>


    </div>
  );
}
