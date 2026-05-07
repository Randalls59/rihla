"use client";

import { motion } from "framer-motion";
import type { DayPlan } from "@/lib/types";

interface ItineraryTimelineProps {
  days: DayPlan[];
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function ItineraryTimeline({ days }: ItineraryTimelineProps) {
  return (
    <div
      style={{
        borderRadius: "var(--r-lg)",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        padding: "24px 28px 26px",
        boxShadow: "0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 32px rgba(0,0,0,0.35)",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
        <span className="label">Your itinerary</span>
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        <span style={{ fontSize: 12, color: "var(--text-3)", fontWeight: 500 }}>
          {days.length} days
        </span>
      </div>

      {/* Timeline scroll container */}
      <div style={{ overflowX: "auto", paddingBottom: 4 }}>
        <div
          style={{
            display: "flex",
            gap: 0,
            minWidth: "max-content",
            position: "relative",
          }}
        >
          {/* Connector line running through */}
          <div style={{
            position: "absolute",
            top: 22,
            left: 22,
            right: 22,
            height: 1,
            background: "linear-gradient(90deg, var(--accent), rgba(212,168,71,0.4))",
            opacity: 0.25,
            zIndex: 0,
          }} />

          {days.map((day, i) => (
            <motion.div
              key={day.day}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease, delay: i * 0.07 }}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minWidth: 148,
                position: "relative",
                zIndex: 1,
                padding: "0 6px",
              }}
            >
              {/* Step dot */}
              <div style={{
                width: 10, height: 10, borderRadius: "50%",
                background: i === 0 ? "var(--accent)"
                  : i === days.length - 1 ? "var(--gold)"
                  : "var(--surface-3)",
                border: `2px solid ${i === 0 ? "var(--accent)" : i === days.length - 1 ? "var(--gold)" : "var(--border-md)"}`,
                boxShadow: i === 0 ? "0 0 8px var(--accent-glow)"
                  : i === days.length - 1 ? "0 0 8px rgba(212,168,71,0.4)"
                  : "none",
                marginBottom: 14,
                marginLeft: 8,
              }} />

              {/* Card */}
              <div
                style={{
                  padding: "14px 16px 16px",
                  borderRadius: "var(--r-md)",
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  flex: 1,
                  transition: "border-color 0.2s, background 0.2s, transform 0.2s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.borderColor = "rgba(124,110,255,0.28)";
                  el.style.background = "rgba(124,110,255,0.06)";
                  el.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.borderColor = "var(--border)";
                  el.style.background = "var(--surface-2)";
                  el.style.transform = "translateY(0)";
                }}
              >
                <div style={{ fontSize: 22, marginBottom: 10, lineHeight: 1 }}>
                  {day.icon}
                </div>
                <p className="label" style={{ marginBottom: 5 }}>
                  Day {day.day} · {day.date}
                </p>
                <p style={{
                  fontSize: 14, fontWeight: 650, color: "var(--text)",
                  letterSpacing: "-0.015em", marginBottom: 7, lineHeight: 1.3,
                }}>
                  {day.label}
                </p>
                <p style={{
                  fontSize: 12, color: "var(--text-2)",
                  lineHeight: 1.6, fontWeight: 400,
                }}>
                  {day.summary}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
