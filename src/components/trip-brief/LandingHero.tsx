"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LandingHeroProps {
  onSubmit: (message: string) => void;
}

const SUGGESTIONS = [
  "5 days in Tokyo from New York, under $4,000",
  "Honeymoon in Bali — 10 nights, luxury, from LA",
  "Family trip to Cancún, spring break, flights from Miami",
  "Weekend in Paris for 2, boutique hotel, under $3k",
];

const GREETINGS = [
  "Where do you want to go?",
  "What trip are you dreaming about?",
  "Tell me about your next adventure.",
  "Where should I take you?",
];

export default function LandingHero({ onSubmit }: LandingHeroProps) {
  const [input, setInput]         = useState("");
  const [listening, setListening] = useState(false);
  const [focused, setFocused]     = useState(false);
  const [greeting]                = useState(
    () => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]
  );
  const textareaRef  = useRef<HTMLTextAreaElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  // Auto-resize textarea as user types
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  function handleSubmit() {
    const v = input.trim();
    if (!v) return;
    onSubmit(v);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input requires Chrome or Edge. Try typing instead.");
      return;
    }
    const rec = new SR();
    rec.continuous     = false;
    rec.interimResults = true;
    rec.lang           = "en-US";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = Array.from(e.results).map((r: any) => r[0].transcript).join("");
      setInput(t);
    };
    rec.onend = () => setListening(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognitionRef.current = rec as any;
    rec.start();
    setListening(true);
  }

  function fillSuggestion(text: string) {
    setInput(text);
    setTimeout(() => textareaRef.current?.focus(), 40);
  }

  return (
    <>
      {/* Sonar pulse keyframes injected once */}
      <style>{`
        @keyframes sonar {
          0%   { transform: scale(1);   opacity: 0.55; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes bounce-dot {
          0%, 100% { transform: translateY(0);    opacity: 0.3; }
          50%       { transform: translateY(-5px); opacity: 1;   }
        }
        .suggestion-chip:hover {
          border-color: #111 !important;
          color: #111 !important;
          background: #fff !important;
        }
        .send-btn:hover { opacity: 0.75 !important; }
        .mic-btn:hover  { background: rgba(0,0,0,0.06) !important; }
      `}</style>

      {/* Full-screen white canvas */}
      <div
        style={{
          minHeight: "100svh",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* ── App name ─────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            position: "absolute",
            top: 28,
            left: 0,
            right: 0,
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#111",
              textTransform: "uppercase",
            }}
          >
            Rihla
          </span>
        </motion.div>

        {/* ── Center group ─────────────────────────────────────────────────── */}
        <div
          style={{
            width: "100%",
            maxWidth: 660,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontSize: "clamp(28px, 5vw, 42px)",
              fontWeight: 700,
              letterSpacing: "-0.035em",
              color: "#111",
              textAlign: "center",
              marginBottom: 28,
              lineHeight: 1.16,
            }}
          >
            {greeting}
          </motion.h1>

          {/* ── Search box ───────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            style={{ width: "100%", marginBottom: 14 }}
          >
            <div
              style={{
                borderRadius: 20,
                border: `1.5px solid ${focused ? "#111" : "rgba(0,0,0,0.11)"}`,
                background: "#fff",
                boxShadow: focused
                  ? "0 0 0 4px rgba(0,0,0,0.05), 0 8px 32px rgba(0,0,0,0.08)"
                  : "0 2px 12px rgba(0,0,0,0.05)",
                transition: "border-color 0.2s, box-shadow 0.25s",
                overflow: "hidden",
              }}
            >
              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={handleKeyDown}
                placeholder={
                  listening
                    ? "Listening…"
                    : "Describe your trip — destination, dates, budget, vibe…"
                }
                rows={1}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  padding: "20px 20px 10px",
                  fontSize: 15,
                  color: "#111",
                  fontFamily: "inherit",
                  resize: "none",
                  lineHeight: 1.65,
                  minHeight: 54,
                  maxHeight: 200,
                  overflowY: "auto",
                  display: "block",
                }}
              />

              {/* Bottom toolbar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "4px 10px 10px",
                }}
              >
                {/* Mic button with sonar ring */}
                <div style={{ position: "relative", width: 36, height: 36 }}>
                  {/* Sonar ring — only visible while listening */}
                  {listening && (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "50%",
                        border: "1.5px solid #111",
                        animation: "sonar 1.3s ease-out infinite",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                  <button
                    className="mic-btn"
                    onClick={toggleVoice}
                    title={listening ? "Stop recording" : "Speak your trip"}
                    style={{
                      position: "relative",
                      zIndex: 1,
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      border: listening ? "none" : "1px solid rgba(0,0,0,0.1)",
                      background: listening ? "#111" : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "background 0.2s, border-color 0.2s",
                    }}
                  >
                    {listening ? (
                      /* Stop square */
                      <svg width="11" height="11" viewBox="0 0 11 11" fill="#fff">
                        <rect width="11" height="11" rx="2" />
                      </svg>
                    ) : (
                      /* Mic icon */
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="rgba(0,0,0,0.38)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" y1="19" x2="12" y2="23" />
                        <line x1="8" y1="23" x2="16" y2="23" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Listening label (center) */}
                <AnimatePresence>
                  {listening && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        fontSize: 12,
                        color: "rgba(0,0,0,0.38)",
                        fontWeight: 500,
                        letterSpacing: "0.01em",
                        pointerEvents: "none",
                      }}
                    >
                      Listening…
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Send button */}
                <AnimatePresence mode="wait">
                  {input.trim() ? (
                    <motion.button
                      key="active"
                      className="send-btn"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      onClick={handleSubmit}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        border: "none",
                        background: "#111",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        transition: "opacity 0.15s",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="19" x2="12" y2="5" />
                        <polyline points="5 12 12 5 19 12" />
                      </svg>
                    </motion.button>
                  ) : (
                    <motion.div
                      key="inactive"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        background: "rgba(0,0,0,0.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="rgba(0,0,0,0.2)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="19" x2="12" y2="5" />
                        <polyline points="5 12 12 5 19 12" />
                      </svg>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* ── Suggestion chips ──────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: "center",
            }}
          >
            {SUGGESTIONS.map((s, i) => (
              <motion.button
                key={s}
                className="suggestion-chip"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.26 + i * 0.06, duration: 0.35 }}
                onClick={() => fillSuggestion(s)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 99,
                  border: "1px solid rgba(0,0,0,0.10)",
                  background: "rgba(0,0,0,0.02)",
                  color: "rgba(0,0,0,0.52)",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontWeight: 400,
                  transition: "border-color 0.15s, color 0.15s, background 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {s}
              </motion.button>
            ))}
          </motion.div>
        </div>

        {/* ── Bottom caption ────────────────────────────────────────────────── */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          style={{
            position: "absolute",
            bottom: 26,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 12,
            color: "rgba(0,0,0,0.26)",
            letterSpacing: "0.01em",
            pointerEvents: "none",
          }}
        >
          Flights · Hotels · Private drivers · Experiences — all in one
        </motion.p>
      </div>
    </>
  );
}
