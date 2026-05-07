"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TripIntent } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  initialMessage: string;
  onPlanReady: (intent?: TripIntent) => void;
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function ChatPanel({ initialMessage, onPlanReady }: ChatPanelProps) {
  const [messages, setMessages]       = useState<Message[]>([]);
  const [input, setInput]             = useState("");
  const [streaming, setStreaming]     = useState(false);
  const [done, setDone]               = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const sendToAI = useCallback(async (history: Message[]) => {
    setStreaming(true);
    setStreamingText("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "", accumulated = "", finalised = false;

      while (true) {
        const { done: readerDone, value } = await reader.read();
        if (readerDone) break;

        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);

            if (event.type === "delta") {
              accumulated += event.text;
              setStreamingText(accumulated.replace("[INTENT_COMPLETE]", "").trimEnd());
            }

            if (event.type === "done") {
              finalised = true;
              const finalText = (event.text as string) ||
                accumulated.replace("[INTENT_COMPLETE]", "").trim();
              setMessages((prev) => [...prev, { role: "assistant", content: finalText }]);
              setStreamingText("");
              setStreaming(false);
              setDone(true);
              const resolvedIntent = event.intent as TripIntent | undefined;
              if (typeof window !== "undefined" && resolvedIntent) {
                // @ts-expect-error runtime side-channel
                window.__voyaiIntent = resolvedIntent;
              }
              setTimeout(() => onPlanReady(resolvedIntent), 1400);
            }

            if (event.type === "need_more" && !finalised) {
              const finalText = accumulated.replace("[INTENT_COMPLETE]", "").trim();
              setMessages((prev) => [...prev, { role: "assistant", content: finalText }]);
              setStreamingText("");
              setStreaming(false);
              setTimeout(() => inputRef.current?.focus(), 80);
            }

            if (event.type === "error") throw new Error(event.message);
          } catch { /* skip malformed */ }
        }
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: "Sorry, I hit a snag. Tell me your destination, dates, and budget and I'll build your plan.",
      }]);
      setStreamingText("");
      setStreaming(false);
    }
  }, [onPlanReady]);

  useEffect(() => {
    const initial: Message[] = [{ role: "user", content: initialMessage }];
    setMessages(initial);
    sendToAI(initial);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSend() {
    const val = input.trim();
    if (!val || streaming || done) return;
    setInput("");
    const updated: Message[] = [...messages, { role: "user", content: val }];
    setMessages(updated);
    sendToAI(updated);
  }

  return (
    <div style={{
      minHeight: "100svh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "58px 24px 24px",
      background: [
        "radial-gradient(ellipse at 50% 15%, rgba(124,110,255,0.1) 0%, transparent 55%)",
        "var(--bg)",
      ].join(","),
    }}>
      <div style={{
        maxWidth: 620, width: "100%",
        display: "flex", flexDirection: "column",
        height: "calc(100svh - 82px)",
      }}>

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div style={{
          paddingBottom: 18,
          display: "flex", alignItems: "center", gap: 10,
          borderBottom: "1px solid var(--border)",
          marginBottom: 20,
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "var(--accent)",
            boxShadow: "0 0 10px var(--accent-glow)",
            animation: streaming ? "pulse-dot 1s ease infinite" : "none",
          }} />
          <span className="label">
            {done ? "Building your itinerary…" : streaming ? "Voyai is thinking" : "Planning your trip"}
          </span>
        </div>

        {/* ── Messages ────────────────────────────────────────────────── */}
        <div style={{
          flex: 1, overflowY: "auto",
          display: "flex", flexDirection: "column",
          gap: 14, paddingRight: 2,
        }}>
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <MessageBubble key={i} role={msg.role} content={msg.content} />
            ))}

            {streaming && (
              <MessageBubble
                key="streaming"
                role="assistant"
                content={streamingText}
                isStreaming
              />
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>

        {/* ── Input ───────────────────────────────────────────────────── */}
        <AnimatePresence>
          {!done && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease }}
              style={{ marginTop: 16, display: "flex", gap: 10 }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={streaming ? "Voyai is thinking…" : "Reply…"}
                disabled={streaming}
                onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
                style={{
                  flex: 1,
                  background: "var(--surface)",
                  border: `1px solid var(--border)`,
                  borderRadius: "var(--r-md)",
                  padding: "13px 18px",
                  fontSize: 15, color: "var(--text)",
                  outline: "none", fontFamily: "inherit",
                  opacity: streaming ? 0.5 : 1,
                  transition: "opacity 0.2s, border-color 0.2s, box-shadow 0.2s",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-focus)";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(124,110,255,0.1)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.25)";
                }}
              />
              <button
                className="btn-primary"
                onClick={handleSend}
                disabled={!input.trim() || streaming}
                style={{
                  opacity: input.trim() && !streaming ? 1 : 0.35,
                  cursor: input.trim() && !streaming ? "pointer" : "not-allowed",
                  flexShrink: 0,
                }}
              >
                Send
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Done banner ─────────────────────────────────────────────── */}
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              style={{
                marginTop: 16, padding: "14px 20px",
                borderRadius: "var(--r-md)",
                background: "var(--green-dim)",
                border: "1px solid rgba(62,207,142,0.25)",
                color: "var(--green)",
                fontSize: 14, fontWeight: 500,
                textAlign: "center",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 9,
              }}
            >
              <span style={{
                width: 8, height: 8, borderRadius: "50%",
                background: "var(--green)",
                boxShadow: "0 0 10px rgba(62,207,142,0.6)",
                display: "inline-block", flexShrink: 0,
              }} />
              Building your itinerary now…
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

// ── MessageBubble ─────────────────────────────────────────────────────────────

function MessageBubble({
  role, content, isStreaming = false,
}: {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}) {
  const isAI = role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease }}
      style={{
        display: "flex",
        justifyContent: isAI ? "flex-start" : "flex-end",
        alignItems: "flex-end",
        gap: 10,
      }}
    >
      {/* AI avatar */}
      {isAI && (
        <div style={{
          width: 30, height: 30, borderRadius: 9, flexShrink: 0,
          background: "linear-gradient(135deg, #7c6eff, #d4a847)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, boxShadow: "0 2px 10px rgba(124,110,255,0.3)",
        }}>
          ✈
        </div>
      )}

      {/* Bubble */}
      <div style={{
        maxWidth: "76%",
        padding: "12px 16px",
        borderRadius: isAI ? "18px 18px 18px 5px" : "18px 18px 5px 18px",
        background: isAI ? "var(--surface)" : "linear-gradient(135deg, #7c6eff, #9b8fff)",
        border: isAI ? "1px solid var(--border)" : "none",
        color: "var(--text)",
        fontSize: 15, lineHeight: 1.65,
        boxShadow: isAI
          ? "0 2px 16px rgba(0,0,0,0.3)"
          : "0 2px 16px rgba(124,110,255,0.25)",
        minWidth: isStreaming && !content ? 60 : undefined,
        minHeight: isStreaming && !content ? 44 : undefined,
        display: "flex", alignItems: isStreaming && !content ? "center" : undefined,
      }}>
        {isStreaming && !content ? (
          /* Typing dots */
          <div style={{ display: "flex", gap: 5, padding: "2px 0" }}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "var(--text-3)", display: "inline-block",
                animation: `pulse-dot 1.2s ease ${i * 0.18}s infinite`,
              }} />
            ))}
          </div>
        ) : (
          <span>
            {content}
            {isStreaming && (
              <span style={{
                display: "inline-block", width: 2, height: "1em",
                background: "rgba(238,238,248,0.6)",
                marginLeft: 3, verticalAlign: "text-bottom",
                animation: "pulse-dot 0.8s ease infinite",
              }} />
            )}
          </span>
        )}
      </div>
    </motion.div>
  );
}
