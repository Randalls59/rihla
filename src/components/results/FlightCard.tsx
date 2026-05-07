"use client";

import { motion } from "framer-motion";
import type { FlightOption } from "@/lib/types";

interface FlightCardProps {
  flight: FlightOption;
  onSwap?: () => void;
}

export default function FlightCard({ flight, onSwap }: FlightCardProps) {
  return (
    <motion.article
      className="card"
      style={{ display: "flex", flexDirection: "column", gap: 0, overflow: "hidden" }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      {/* ── Colour strip ──────────────────────────────────────────────── */}
      <div style={{ height: 2, background: "linear-gradient(90deg, #7c6eff, #b09bff)" }} />

      <div style={{ padding: "20px 22px 22px", display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>

        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: "var(--accent-dim)",
              border: "1px solid rgba(124,110,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 750,
              color: "var(--accent-2)",
              letterSpacing: "0.02em",
            }}>
              {flight.airlineLogo}
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 650, color: "var(--text)", lineHeight: 1.2 }}>
                {flight.airline}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>{flight.cabin}</p>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{
              fontSize: 26, fontWeight: 800, letterSpacing: "-0.04em",
              color: "var(--text)", lineHeight: 1,
            }}>
              ${flight.price.toLocaleString()}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>per person</p>
          </div>
        </div>

        {/* Route diagram */}
        <div style={{
          padding: "16px 18px",
          borderRadius: "var(--r-md)",
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}>
          {/* Origin */}
          <div style={{ textAlign: "center", minWidth: 44 }}>
            <p style={{
              fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em",
              color: "var(--text)", lineHeight: 1,
            }}>
              {flight.origin}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4 }}>
              {flight.departureTime.split("·")[1]?.trim()}
            </p>
          </div>

          {/* Flight path */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <p style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 500 }}>
              {flight.duration}
            </p>
            <div style={{ width: "100%", position: "relative", height: 10, display: "flex", alignItems: "center" }}>
              <div style={{
                flex: 1, height: 1,
                background: "linear-gradient(90deg, var(--accent), rgba(212,168,71,0.5))",
              }} />
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: "var(--gold)",
                boxShadow: "0 0 8px rgba(212,168,71,0.6)",
                flexShrink: 0,
              }} />
            </div>
            <p style={{
              fontSize: 10, fontWeight: 650,
              color: flight.stops === 0 ? "var(--green)" : "var(--text-3)",
              letterSpacing: "0.04em", textTransform: "uppercase",
            }}>
              {flight.stops === 0 ? "Nonstop ✓" : `${flight.stops} stop`}
            </p>
          </div>

          {/* Destination */}
          <div style={{ textAlign: "center", minWidth: 44 }}>
            <p style={{
              fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em",
              color: "var(--text)", lineHeight: 1,
            }}>
              {flight.destination}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4 }}>
              {flight.arrivalTime.split("·")[1]?.trim()}
            </p>
          </div>
        </div>

        {/* AI reason */}
        <p style={{
          fontSize: 12, color: "var(--text-2)", lineHeight: 1.65,
          paddingLeft: 14,
          borderLeft: "2px solid rgba(124,110,255,0.3)",
        }}>
          {flight.aiReason}
        </p>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
          <button className="btn-ghost" onClick={onSwap} style={{ flex: 1 }}>
            Swap
          </button>
          <a
            href={flight.deeplink}
            className="btn-primary"
            style={{
              flex: 2, display: "flex", alignItems: "center", justifyContent: "center",
              textDecoration: "none",
            }}
          >
            Book flight →
          </a>
        </div>
      </div>
    </motion.article>
  );
}
