"use client";

import { motion } from "framer-motion";
import type { TripPlan } from "@/lib/types";

interface BestPlanHeaderProps {
  plan: TripPlan;
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function BestPlanHeader({ plan }: BestPlanHeaderProps) {
  const breakdown = [
    { label: "Flight",  value: plan.flight.price,       icon: "✈", color: "#7c6eff" },
    { label: "Hotel",   value: plan.hotel.totalPrice,    icon: "◈", color: "#d4a847" },
    ...(plan.car ? [{ label: "Car", value: plan.car.totalPrice, icon: "◎", color: "#3ecf8e" }] : []),
  ];

  return (
    <div
      style={{
        borderRadius: "var(--r-xl)",
        overflow: "hidden",
        position: "relative",
        background: "var(--surface)",
        border: "1px solid var(--border-md)",
        boxShadow: "0 2px 0 rgba(255,255,255,0.04) inset, 0 24px 80px rgba(0,0,0,0.55)",
      }}
    >
      {/* ── Rainbow top stripe ─────────────────────────────────────────── */}
      <div style={{
        height: 2,
        background: "linear-gradient(90deg, #7c6eff 0%, #b09bff 40%, #d4a847 100%)",
      }} />

      {/* ── Ambient glow ───────────────────────────────────────────────── */}
      <div aria-hidden style={{
        position: "absolute", top: 0, left: "50%",
        transform: "translateX(-50%)",
        width: "70%", height: 160,
        background: "radial-gradient(ellipse, rgba(124,110,255,0.09) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ padding: "32px 36px 30px", position: "relative" }}>

        {/* ── Top row: label + savings ────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <span className="label">Best plan found</span>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
          <span className="pill pill-green">
            ↓ ${plan.savings.toLocaleString()} under budget
          </span>
          <span className="pill pill-gold">✦ {plan.fitLabel}</span>
        </div>

        {/* ── Hero price row ──────────────────────────────────────────── */}
        <div style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 24,
          marginBottom: 28,
        }}>
          {/* Price */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              <span
                style={{
                  fontSize: "clamp(52px, 7vw, 76px)",
                  fontWeight: 800,
                  letterSpacing: "-0.045em",
                  lineHeight: 1,
                  color: "var(--text)",
                  display: "block",
                }}
              >
                ${plan.totalCost.toLocaleString()}
              </span>
              <span style={{ fontSize: 14, color: "var(--text-3)", fontWeight: 400, marginTop: 6, display: "block" }}>
                Estimated total · all included
              </span>
            </motion.div>
          </div>

          {/* Cost breakdown cards */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {breakdown.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease, delay: 0.1 + i * 0.07 }}
                style={{
                  padding: "14px 18px",
                  borderRadius: "var(--r-md)",
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  minWidth: 100,
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* colour underline */}
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  height: 2,
                  background: item.color,
                  opacity: 0.6,
                }} />
                <div style={{
                  fontSize: 18, marginBottom: 6, lineHeight: 1,
                  color: item.color,
                }}>
                  {item.icon}
                </div>
                <div style={{
                  fontSize: 18, fontWeight: 750,
                  letterSpacing: "-0.03em",
                  color: "var(--text)",
                }}>
                  ${item.value.toLocaleString()}
                </div>
                <div className="label" style={{ marginTop: 3 }}>
                  {item.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── AI insight bar ──────────────────────────────────────────── */}
        <div
          style={{
            padding: "16px 20px",
            borderRadius: "var(--r-md)",
            background: "rgba(124,110,255,0.06)",
            border: "1px solid rgba(124,110,255,0.13)",
            display: "flex",
            gap: 14,
            alignItems: "flex-start",
          }}
        >
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: "linear-gradient(135deg, #7c6eff, #d4a847)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, marginTop: 1,
          }}>
            ✈
          </div>
          <p style={{
            fontSize: 14, color: "var(--text-2)",
            lineHeight: 1.72, margin: 0, fontWeight: 400,
          }}>
            {plan.aiSummary}
          </p>
        </div>

      </div>
    </div>
  );
}
