"use client";

import { motion } from "framer-motion";
import type { CarOption } from "@/lib/types";

interface CarCardProps {
  car: CarOption;
  onSwap?: () => void;
  onRemove?: () => void;
}

export default function CarCard({ car, onSwap, onRemove }: CarCardProps) {
  return (
    <motion.article
      className="card"
      style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      {/* ── Colour strip ──────────────────────────────────────────────── */}
      <div style={{ height: 2, background: "linear-gradient(90deg, #3ecf8e, #5ee8a8)" }} />

      <div style={{ padding: "20px 22px 22px", display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 22 }}>🚗</span>
              <span className="pill pill-accent" style={{ fontSize: 10 }}>Day 3 only</span>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>
              {car.carModel}
            </p>
            <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 3 }}>
              {car.provider} · {car.carType}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{
              fontSize: 26, fontWeight: 800, letterSpacing: "-0.04em",
              color: "var(--text)", lineHeight: 1,
            }}>
              ${car.totalPrice}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>
              {car.days} day · ${car.pricePerDay}/day
            </p>
          </div>
        </div>

        {/* Pickup info */}
        <div style={{
          padding: "14px 16px",
          borderRadius: "var(--r-md)",
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
        }}>
          <p className="label" style={{ marginBottom: 5 }}>Pickup details</p>
          <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.01em" }}>
            {car.pickupLocation}
          </p>
          <p style={{ fontSize: 12, color: "var(--accent-2)", marginTop: 3, fontWeight: 500 }}>
            {car.pickupTime}
          </p>
        </div>

        {/* Features */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {car.features.map((f) => (
            <span key={f} style={{
              fontSize: 11, padding: "3px 9px",
              borderRadius: 6,
              background: "var(--green-dim)",
              border: "1px solid rgba(62,207,142,0.18)",
              color: "var(--green)",
            }}>
              ✓ {f}
            </span>
          ))}
        </div>

        {/* AI reason */}
        <p style={{
          fontSize: 12, color: "var(--text-2)", lineHeight: 1.65,
          paddingLeft: 14,
          borderLeft: "2px solid rgba(62,207,142,0.3)",
        }}>
          {car.aiReason}
        </p>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
          <button
            className="btn-ghost"
            onClick={onRemove}
            style={{ padding: "9px 13px", fontSize: 12 }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.08)";
              e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)";
              e.currentTarget.style.color = "#f87171";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "";
              e.currentTarget.style.borderColor = "";
              e.currentTarget.style.color = "";
            }}
          >
            Remove
          </button>
          <button className="btn-ghost" onClick={onSwap} style={{ flex: 1 }}>
            Swap
          </button>
          <a
            href={car.deeplink}
            style={{
              flex: 1, padding: "11px 16px",
              borderRadius: "var(--r-sm)",
              background: "var(--green-dim)",
              border: "1px solid rgba(62,207,142,0.25)",
              color: "var(--green)",
              fontSize: 13, fontWeight: 650,
              textAlign: "center", textDecoration: "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "opacity 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.75"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
          >
            Book →
          </a>
        </div>
      </div>
    </motion.article>
  );
}
