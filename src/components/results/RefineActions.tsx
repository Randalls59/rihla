"use client";

import { motion, AnimatePresence } from "framer-motion";
import { REFINE_OPTIONS } from "@/lib/mock-data";
import type { RefineTrigger } from "@/lib/types";

interface RefineActionsProps {
  onRefine: (key: RefineTrigger) => void;
  isLoading?: boolean;
}

export default function RefineActions({ onRefine, isLoading }: RefineActionsProps) {
  return (
    <div
      style={{
        borderRadius: "var(--r-lg)",
        padding: "20px 24px 22px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.04) inset",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span className="label">Refine your plan</span>
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        <AnimatePresence>
          {isLoading && (
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              style={{ fontSize: 12, color: "var(--accent-2)", display: "flex", alignItems: "center", gap: 6 }}
            >
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "var(--accent)", display: "inline-block",
                animation: "pulse-dot 1s ease infinite",
              }} />
              Re-ranking…
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {REFINE_OPTIONS.map(({ key, label, icon }, i) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
            onClick={() => !isLoading && onRefine(key as RefineTrigger)}
            disabled={isLoading}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "9px 15px",
              borderRadius: "var(--r-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: isLoading ? "var(--text-4)" : "var(--text-2)",
              fontSize: 13, fontWeight: 500,
              cursor: isLoading ? "not-allowed" : "pointer",
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}
            whileHover={!isLoading ? {
              background: "rgba(124,110,255,0.1)",
              borderColor: "rgba(124,110,255,0.25)",
              color: "var(--text)",
            } : {}}
            whileTap={!isLoading ? { scale: 0.97 } : {}}
          >
            <span style={{ fontSize: 15 }}>{icon}</span>
            {label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
